import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import https from 'https';
import axios from 'axios';
import { HfInference } from '@huggingface/inference';
import Replicate from 'replicate';
import { v2 as cloudinary } from 'cloudinary';
import { User } from './src/models/User';
import { Product } from './src/models/Product';
import { Review } from './src/models/Review';
import { TryOn } from './src/models/TryOn';
import { StitchingOrder } from './src/models/StitchingOrder';

dotenv.config();

// Configure Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
    const app = express();
    const PORT = 3000;

    app.use(express.json({ limit: '50mb' }));
    app.use(cors());

    mongoose.set('bufferCommands', false);

    // Connect to MongoDB (Background)
    const MONGODB_URI = process.env.MONGODB_URI;
    if (MONGODB_URI) {
        mongoose
            .connect(MONGODB_URI, {
                serverSelectionTimeoutMS: 5000,
            })
            .then(() => console.log('Connected to MongoDB Atlas'))
            .catch((err) => console.error('MongoDB connection error:', err));
    } else {
        console.warn(
            'MONGODB_URI not found in environment variables. Database features will be disabled.',
        );
    }

    // API Routes
    app.get('/api/health', (req, res) => {
        res.json({
            status: 'ok',
            database:
                mongoose.connection.readyState === 1
                    ? 'connected'
                    : 'disconnected',
            uri: !!process.env.MONGODB_URI,
        });
    });

    // Auth routes
    const authenticateToken = (req: any, res: any, next: any) => {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];

        if (!token) return res.status(401).json({ error: 'Access denied' });

        jwt.verify(
            token,
            process.env.JWT_SECRET || 'default_secret',
            (err: any, user: any) => {
                if (err)
                    return res.status(403).json({ error: 'Invalid token' });
                req.user = user;
                next();
            },
        );
    };

    app.get('/api/user/profile', authenticateToken, async (req: any, res) => {
        try {
            const isLite = req.query.lite === '1';
            const user = isLite
                ? await User.findById(req.user.userId).select(
                      '_id role fullName email profileImage connectedShops connectedTailors businessName',
                  )
                : await User.findById(req.user.userId)
                      .select('-password')
                      .populate(
                          'connectedShops',
                          'businessName storeDescription profileImage businessAddress',
                      )
                      .populate(
                          'connectedTailors',
                          'fullName profileImage city specialization experience',
                      );

            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }

            res.json(user);
        } catch (err) {
            console.error('Profile fetch server error:', err);
            res.status(500).json({ error: 'Server error' });
        }
    });

    const getAvatarGenerationErrorMessage = (err: unknown) => {
        const rawMessage =
            err instanceof Error
                ? err.message
                : typeof err === 'string'
                  ? err
                  : '';
        const rawText =
            `${rawMessage} ${JSON.stringify(err ?? {})}`.toLowerCase();

        if (
            rawText.includes('quota') ||
            rawText.includes('rate limit') ||
            rawText.includes('429') ||
            rawText.includes('credits') ||
            rawText.includes('limit exceeded')
        ) {
            return 'No more credits.';
        }

        if (
            rawText.includes('unauthorized') ||
            rawText.includes('invalid token') ||
            rawText.includes('401') ||
            rawText.includes('403')
        ) {
            return 'AI avatar service key is invalid.';
        }

        if (
            rawText.includes('internal') ||
            rawText.includes('server') ||
            rawText.includes('unavailable') ||
            rawText.includes('500') ||
            rawText.includes('503') ||
            rawText.includes('timeout')
        ) {
            return 'Server error. Try after sometime.';
        }

        return 'Avatar generation failed. Please try again.';
    };

    const parseOptionalNumber = (value: unknown) => {
        const parsed = Number(value);
        return Number.isFinite(parsed) ? parsed : null;
    };

    const buildLocationDocument = async (payload: any) => {
        const latitude = parseOptionalNumber(payload.currentLatitude);
        const longitude = parseOptionalNumber(payload.currentLongitude);

        const locationLabel =
            payload.locationLabel ||
            payload.currentLocation ||
            payload.fullAddress ||
            payload.businessAddress ||
            [payload.city, payload.state, payload.pincode]
                .filter(Boolean)
                .join(', ');

        if (latitude !== null && longitude !== null) {
            return {
                location: {
                    type: 'Point',
                    coordinates: [longitude, latitude],
                },
                locationLabel: locationLabel || undefined,
                locationLatitude: latitude,
                locationLongitude: longitude,
                locationUpdatedAt: new Date(),
            };
        }

        const searchQuery = [
            payload.fullAddress,
            payload.businessAddress,
            payload.city,
            payload.state,
            payload.pincode,
        ]
            .filter(Boolean)
            .join(', ');

        if (searchQuery) {
            try {
                const geocodeResponse = await axios.get(
                    'https://nominatim.openstreetmap.org/search',
                    {
                        params: {
                            format: 'jsonv2',
                            limit: 1,
                            q: searchQuery,
                        },
                        headers: {
                            'User-Agent': 'StitchAI/1.0',
                        },
                    },
                );

                const geocodeResult = geocodeResponse.data?.[0];
                const geocodedLatitude = parseOptionalNumber(
                    geocodeResult?.lat,
                );
                const geocodedLongitude = parseOptionalNumber(
                    geocodeResult?.lon,
                );

                if (geocodedLatitude !== null && geocodedLongitude !== null) {
                    return {
                        location: {
                            type: 'Point',
                            coordinates: [geocodedLongitude, geocodedLatitude],
                        },
                        locationLabel:
                            geocodeResult?.display_name ||
                            locationLabel ||
                            undefined,
                        locationLatitude: geocodedLatitude,
                        locationLongitude: geocodedLongitude,
                        locationUpdatedAt: new Date(),
                    };
                }
            } catch (geocodeError) {
                console.warn('Approximate geocoding failed:', geocodeError);
            }
        }

        return {
            locationLabel: locationLabel || undefined,
            locationUpdatedAt: new Date(),
        };
    };

    const buildGeoQuery = (query: any) => {
        const lat = parseOptionalNumber(query.lat);
        const lng = parseOptionalNumber(query.lng);

        if (lat === null || lng === null) {
            return null;
        }

        const radiusMetersRaw = parseOptionalNumber(
            query.radiusMeters || query.radius || 5000,
        );
        const radiusMeters = Math.min(
            Math.max(radiusMetersRaw ?? 5000, 1000),
            50000,
        );

        return {
            near: {
                type: 'Point' as const,
                coordinates: [lng, lat] as [number, number],
            },
            maxDistance: radiusMeters,
        };
    };

    app.post(
        '/api/generate-avatar',
        authenticateToken,
        async (req: any, res) => {
            try {
                // Check if user already has an avatar
                const user = await User.findById(req.user.userId);
                if (!user) {
                    return res.status(404).json({ error: 'User not found' });
                }

                if (user.base_avatar_standing) {
                    return res.json({ avatarUrl: user.base_avatar_standing });
                }

                const apiToken = process.env.REPLICATE_API_TOKEN;
                if (!apiToken) {
                    return res.status(500).json({
                        error: 'Replicate API token is missing. Set REPLICATE_API_TOKEN in your .env file.',
                    });
                }

                const { frontPortrait } = req.body;

                if (!frontPortrait) {
                    return res.status(400).json({
                        error: 'Please upload a clear front-facing portrait.',
                    });
                }

                const uploadToCloudinary = async (
                    dataUrl: string,
                    publicId: string,
                ) => {
                    const result = await cloudinary.uploader.upload(dataUrl, {
                        public_id: publicId,
                        folder: 'stitchai/avatars',
                    });
                    return result.secure_url;
                };

                const frontUrl = await uploadToCloudinary(
                    frontPortrait,
                    `user_${req.user.userId}_front`,
                );

                const replicate = new Replicate({ auth: apiToken });

                const prompt =
                    'Full body standing photo of the SAME person from the reference image.Strictly preserve the exact face, facial structure, skin tone, hairstyle, beard, and identity.The person is standing straight, natural posture, facing forward, hands relaxed.No change in identity under any condition.Wearing a simple plain t-shirt and basic jeans, minimal clothing details, no patterns.Clean studio background, soft lighting, realistic shadows.Highly realistic, sharp focus, ultra detailed, 4k quality.Do NOT change face, do NOT generate a different person.';

                const input = {
                    prompt: prompt,
                    image_input: [frontUrl],
                    aspect_ratio: '1:1',
                    output_format: 'jpg',
                };
                const output = await replicate.run(
                    'google/gemini-2.5-flash-image',
                    {
                        input: input,
                    },
                );

                const first = Array.isArray(output) ? output[0] : output;
                const avatarUrl =
                    typeof first === 'string'
                        ? first
                        : typeof (first as any)?.url === 'function'
                          ? (first as any).url()
                          : String(first ?? '');

                if (!avatarUrl) {
                    return res.status(500).json({
                        error: 'Avatar generation failed. Please try again.',
                    });
                }

                // Save avatar URL and source image to user profile
                user.avatarSourceImages = {
                    frontPortrait: frontUrl,
                } as any;
                user.base_avatar_standing = avatarUrl;
                user.base_avatar_sitting = avatarUrl;
                await user.save();

                res.json({ avatarUrl });
            } catch (err) {
                console.error('Replicate avatar generation error:', err);
                res.status(500).json({
                    error: getAvatarGenerationErrorMessage(err),
                });
            }
        },
    );

    app.post('/api/try-on', authenticateToken, async (req: any, res) => {
        try {
            const apiToken = process.env.REPLICATE_API_TOKEN;

            if (!apiToken) {
                return res.status(500).json({
                    error: 'Replicate API token is missing',
                });
            }

            const { userImage, fabricImage, clothingType, productId } =
                req.body;

            // ✅ Validate input
            if (!userImage || !fabricImage || !clothingType || !productId) {
                return res.status(400).json({
                    error: 'Missing required fields',
                });
            }

            const replicate = new Replicate({ auth: apiToken });

            const prompt = `A highly realistic image of the SAME person from the reference image. The person is wearing a ${clothingType} made from the provided fabric image. Strictly use the fabric texture, color, and pattern from the fabric reference. Preserve exact face, identity, hairstyle, and body structure. Clothing must look natural and properly fitted. Studio lighting, clean background, ultra realistic, sharp focus, 4k quality. Do NOT change face. Do NOT generate a different person.`;

            // ✅ Generate image
            const output = await replicate.run(
                'google/gemini-2.5-flash-image',
                {
                    input: {
                        prompt,
                        image_input: [userImage, fabricImage],
                        aspect_ratio: '1:1',
                        output_format: 'jpg',
                    },
                },
            );

            let tryOnUrl: any;

            if (Array.isArray(output)) {
                tryOnUrl = output[0]?.url ? output[0].url() : output[0];
            } else if (typeof output?.url === 'function') {
                tryOnUrl = output.url();
            } else {
                tryOnUrl = output;
            }

            if (!tryOnUrl) {
                return res.status(500).json({
                    error: 'Image generation failed',
                });
            }

            // 🔥 GET PRODUCT
            const product = await Product.findById(productId);
            if (!product) {
                return res.status(404).json({ error: 'Product not found' });
            }

            // 🔥 GET USER
            const user = await User.findById(req.user.userId);
            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }

            // ✅ SAVE TO DATABASE (ALL REQUIRED FIELDS)
            const newTryOn = await TryOn.create({
                userId: req.user.userId,
                userName: user.fullName,
                productId,
                productName: product.name,
                sellerId: product.sellerId,
                userImage,
                fabricImage,
                resultImage: tryOnUrl,
                clothingType,
                visibility: 'private',
            });

            // ✅ Update product try-on count
            await Product.findByIdAndUpdate(productId, {
                $inc: { tryOnCount: 1 },
            });

            // ✅ Return saved result
            res.json({
                success: true,
                tryOn: newTryOn,
            });
        } catch (err: any) {
            console.error('🔥 Try-on Error:', err);

            res.status(500).json({
                error: 'Try-on failed',
                details: err?.message,
            });
        }
    });
    app.delete(
        '/api/avatar/delete',
        authenticateToken,
        async (req: any, res) => {
            try {
                const user = await User.findById(req.user.userId);
                if (!user) {
                    return res.status(404).json({ error: 'User not found' });
                }

                // Delete images from Cloudinary if they exist
                const deleteFromCloudinary = async (url: string) => {
                    if (url && url.includes('cloudinary')) {
                        try {
                            const publicId = url
                                .split('/')
                                .pop()
                                ?.split('.')[0];
                            if (publicId) {
                                await cloudinary.uploader.destroy(
                                    `stitchai/avatars/${publicId}`,
                                );
                            }
                        } catch (err) {
                            console.warn(
                                'Failed to delete from Cloudinary:',
                                err,
                            );
                        }
                    }
                };

                if (user.avatarSourceImages) {
                    await Promise.all([
                        deleteFromCloudinary(
                            user.avatarSourceImages.frontPortrait,
                        ),
                        deleteFromCloudinary(
                            user.avatarSourceImages.fullBodyStanding,
                        ),
                        deleteFromCloudinary(
                            user.avatarSourceImages.sideProfile,
                        ),
                    ]);
                }

                // Clear avatar data from user profile
                user.avatarSourceImages = undefined;
                user.base_avatar_standing = undefined;
                user.base_avatar_sitting = undefined;
                await user.save();

                res.json({ message: 'Avatar deleted successfully' });
            } catch (err) {
                console.error('Avatar deletion error:', err);
                res.status(500).json({ error: 'Failed to delete avatar' });
            }
        },
    );

    app.patch('/api/user/profile', authenticateToken, async (req: any, res) => {
        try {
            const {
                fullName,
                phoneNumber,
                profileImage,
                businessName,
                businessAddress,
                storeDescription,
                creditsPerNewUser,
                avatarSourceImages,
                base_avatar_standing,
                base_avatar_sitting,
            } = req.body;
            const parsedCreditsPerNewUser = Number(creditsPerNewUser);
            const user = await User.findByIdAndUpdate(
                req.user.userId,
                {
                    fullName,
                    phoneNumber,
                    profileImage,
                    businessName,
                    businessAddress,
                    storeDescription,
                    creditsPerNewUser: Number.isFinite(parsedCreditsPerNewUser)
                        ? parsedCreditsPerNewUser
                        : undefined,
                    avatarSourceImages,
                    base_avatar_standing,
                    base_avatar_sitting,
                },
                { returnDocument: 'after' },
            ).select('-password');
            res.json(user);
        } catch (err) {
            res.status(500).json({ error: 'Server error' });
        }
    });

    app.patch(
        '/api/user/shop-settings',
        authenticateToken,
        async (req: any, res) => {
            try {
                const { shopBanners } = req.body;
                const user = await User.findByIdAndUpdate(
                    req.user.userId,
                    { shopBanners },
                    { returnDocument: 'after' },
                ).select('-password');
                res.json(user);
            } catch (err) {
                res.status(500).json({ error: 'Server error' });
            }
        },
    );

    app.get('/api/seller/stats', authenticateToken, async (req: any, res) => {
        try {
            if (req.user.role !== 'seller') {
                return res.status(403).json({ error: 'Unauthorized' });
            }

            const sellerId = req.user.userId;
            const now = new Date();
            const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
            const seriesStart = new Date(
                monthStart.getFullYear(),
                monthStart.getMonth() - 6,
                1,
            );

            const [totalProducts, sellerUser, connectedUsers, sellerProducts] =
                await Promise.all([
                    Product.countDocuments({ sellerId }).catch((e) => {
                        console.error('Stats count error:', e);
                        return 0;
                    }),
                    User.findById(sellerId).catch((e) => {
                        console.error('Stats find user error:', e);
                        return null;
                    }),
                    User.find({ role: 'user', connectedShops: sellerId })
                        .select('_id')
                        .lean()
                        .catch((e) => {
                            console.error('Stats connected users error:', e);
                            return [];
                        }),
                    Product.find({ sellerId })
                        .select('_id')
                        .lean()
                        .catch((e) => {
                            console.error('Stats seller products error:', e);
                            return [];
                        }),
                ]);

            const connectedUserIds = connectedUsers.map((u: any) => u._id);
            const sellerProductIds = sellerProducts.map((p: any) => p._id);

            let totalTryOns = 0;
            let monthlyTryons: Array<{
                _id: { year: number; month: number };
                tryons: number;
                users: number;
            }> = [];

            if (connectedUserIds.length > 0 && sellerProductIds.length > 0) {
                totalTryOns = await TryOn.countDocuments({
                    userId: { $in: connectedUserIds },
                    productId: { $in: sellerProductIds },
                }).catch((e) => {
                    console.error('Stats total tryons error:', e);
                    return 0;
                });

                monthlyTryons = await TryOn.aggregate([
                    {
                        $match: {
                            userId: { $in: connectedUserIds },
                            productId: { $in: sellerProductIds },
                            createdAt: { $gte: seriesStart },
                        },
                    },
                    {
                        $group: {
                            _id: {
                                year: { $year: '$createdAt' },
                                month: { $month: '$createdAt' },
                            },
                            tryons: { $sum: 1 },
                            usersSet: { $addToSet: '$userId' },
                        },
                    },
                    {
                        $project: {
                            _id: 1,
                            tryons: 1,
                            users: { $size: '$usersSet' },
                        },
                    },
                ]).catch((e) => {
                    console.error('Stats monthly tryons error:', e);
                    return [];
                });
            }

            const monthlyMap = new Map(
                monthlyTryons.map((item) => [
                    `${item._id.year}-${String(item._id.month).padStart(2, '0')}`,
                    item,
                ]),
            );

            const engagementSeries = Array.from({ length: 7 }, (_, index) => {
                const date = new Date(
                    monthStart.getFullYear(),
                    monthStart.getMonth() - (6 - index),
                    1,
                );
                const year = date.getFullYear();
                const month = date.getMonth() + 1;
                const key = `${year}-${String(month).padStart(2, '0')}`;
                const row = monthlyMap.get(key);

                return {
                    name: date.toLocaleString('en-US', { month: 'short' }),
                    users: row?.users || 0,
                    tryons: row?.tryons || 0,
                };
            });

            res.json({
                totalProducts,
                totalTryOns,
                creditsUsed: sellerUser?.totalCredits || 0,
                activeUsers: connectedUsers.length,
                totalCredits: sellerUser?.totalCredits || 1000,
                creditsPerNewUser: sellerUser?.creditsPerNewUser || 10,
                engagementSeries,
            });
        } catch (err) {
            console.error('Stats API generic error:', err);
            res.status(500).json({ error: 'Server error' });
        }
    });

    app.get('/api/seller/reviews', authenticateToken, async (req: any, res) => {
        try {
            if (req.user.role !== 'seller') {
                return res.status(403).json({ error: 'Unauthorized' });
            }

            const products = await Product.find({ sellerId: req.user.userId })
                .select('_id name images')
                .lean();

            if (products.length === 0) {
                return res.json([]);
            }

            const productById = new Map(
                products.map((product: any) => [
                    product._id.toString(),
                    {
                        name: product.name,
                        image: Array.isArray(product.images)
                            ? product.images[0]
                            : undefined,
                    },
                ]),
            );

            const productIds = products.map((product: any) => product._id);

            const reviews = await Review.find({
                productId: { $in: productIds },
            })
                .sort({ createdAt: -1 })
                .lean();

            const normalized = reviews.map((review: any) => {
                const product = productById.get(review.productId.toString());
                return {
                    ...review,
                    productName: product?.name || 'Unnamed Product',
                    productImage: product?.image,
                };
            });

            res.json(normalized);
        } catch (err) {
            console.error('Seller reviews API error:', err);
            res.status(500).json({ error: 'Server error' });
        }
    });

    app.post(
        '/api/user/change-password',
        authenticateToken,
        async (req: any, res) => {
            try {
                const { currentPassword, newPassword } = req.body;
                const user = await User.findById(req.user.userId);
                if (!user)
                    return res.status(404).json({ error: 'User not found' });

                const isMatch = await bcrypt.compare(
                    currentPassword,
                    user.password,
                );
                if (!isMatch)
                    return res
                        .status(400)
                        .json({ error: 'Incorrect current password' });

                user.password = await bcrypt.hash(newPassword, 10);
                await user.save();

                res.json({ message: 'Password updated successfully' });
            } catch (err) {
                res.status(500).json({ error: 'Server error' });
            }
        },
    );

    // --- PRODUCT API ---
    app.get('/api/products', authenticateToken, async (req: any, res) => {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 8;
            const skip = (page - 1) * limit;

            const query: any = { sellerId: req.user.userId };

            const [products, total] = await Promise.all([
                Product.find(query)
                    .sort({ createdAt: -1 })
                    .skip(skip)
                    .limit(limit),
                Product.countDocuments(query),
            ]);

            res.json({
                products,
                pagination: {
                    total,
                    page,
                    pages: Math.ceil(total / limit),
                },
            });
        } catch (err) {
            res.status(500).json({ error: 'Server error' });
        }
    });

    app.post('/api/products', authenticateToken, async (req: any, res) => {
        try {
            if (req.user.role !== 'seller')
                return res.status(403).json({ error: 'Unauthorized' });

            const product = new Product({
                ...req.body,
                sellerId: req.user.userId,
            });

            await product.save();
            res.status(201).json(product);
        } catch (err) {
            res.status(500).json({ error: 'Server error' });
        }
    });

    app.patch('/api/products/:id', authenticateToken, async (req: any, res) => {
        try {
            const product = await Product.findOneAndUpdate(
                { _id: req.params.id, sellerId: req.user.userId },
                { ...req.body, updatedAt: Date.now() },
                { returnDocument: 'after' },
            );
            if (!product)
                return res.status(404).json({ error: 'Product not found' });
            res.json(product);
        } catch (err) {
            res.status(500).json({ error: 'Server error' });
        }
    });

    app.delete(
        '/api/products/:id',
        authenticateToken,
        async (req: any, res) => {
            try {
                const product = await Product.findOneAndDelete({
                    _id: req.params.id,
                    sellerId: req.user.userId,
                });
                if (!product)
                    return res.status(404).json({ error: 'Product not found' });
                res.json({ message: 'Product deleted' });
            } catch (err) {
                res.status(500).json({ error: 'Server error' });
            }
        },
    );

    // --- PUBLIC PRODUCT ACCESS ---
    app.get('/api/public/products/:id', async (req, res) => {
        try {
            const product = await Product.findById(req.params.id);
            if (!product)
                return res.status(404).json({ error: 'Product not found' });

            const seller = await User.findById(product.sellerId).select(
                'businessName profileImage businessAddress phoneNumber',
            );
            res.json({ product, seller });
        } catch (err) {
            res.status(500).json({ error: 'Server error' });
        }
    });

    // --- REVIEWS API ---
    app.get('/api/products/:id/reviews', async (req, res) => {
        try {
            const reviews = await Review.find({
                productId: req.params.id,
            }).sort({ createdAt: -1 });
            res.json(reviews);
        } catch (err) {
            res.status(500).json({ error: 'Server error' });
        }
    });

    app.post(
        '/api/products/:id/reviews',
        authenticateToken,
        async (req: any, res) => {
            try {
                const { rating, comment } = req.body;
                const numericRating = Number(rating);
                if (
                    !Number.isFinite(numericRating) ||
                    numericRating < 1 ||
                    numericRating > 5
                ) {
                    return res
                        .status(400)
                        .json({ error: 'Rating must be between 1 and 5' });
                }

                if (!String(comment || '').trim()) {
                    return res
                        .status(400)
                        .json({ error: 'Comment is required' });
                }

                const user = await User.findById(req.user.userId);
                if (!user)
                    return res.status(404).json({ error: 'User not found' });

                const product = await Product.findById(req.params.id).select(
                    'sellerId',
                );
                if (!product)
                    return res.status(404).json({ error: 'Product not found' });

                if (
                    product.sellerId?.toString() === req.user.userId?.toString()
                ) {
                    return res
                        .status(403)
                        .json({ error: 'You cannot review your own product' });
                }

                const review = new Review({
                    productId: req.params.id,
                    userId: req.user.userId,
                    userName: user.fullName || user.email.split('@')[0],
                    userImage: user.profileImage,
                    rating: numericRating,
                    comment: String(comment).trim(),
                });

                await review.save();
                res.status(201).json(review);
            } catch (err) {
                res.status(500).json({ error: 'Server error' });
            }
        },
    );

    // --- SHOP EXPLORATION API ---
    let tailorsListCache: {
        expiresAt: number;
        data: any[];
    } | null = null;

    app.get('/api/tailors', async (req, res) => {
        try {
            const geoQuery = buildGeoQuery(req.query);

            if (geoQuery) {
                const tailors = await User.aggregate([
                    {
                        $geoNear: {
                            near: geoQuery.near,
                            distanceField: 'distance',
                            spherical: true,
                            maxDistance: geoQuery.maxDistance,
                            query: { role: 'tailor' },
                        },
                    },
                    {
                        $project: {
                            password: 0,
                        },
                    },
                ]);

                return res.json(tailors);
            }

            const now = Date.now();
            if (tailorsListCache && tailorsListCache.expiresAt > now) {
                return res.json(tailorsListCache.data);
            }

            const tailors = await User.find({ role: 'tailor' })
                .select(
                    '_id fullName city specialization experience pricing profileImage locationLabel locationLatitude locationLongitude locationUpdatedAt',
                )
                .lean();

            tailorsListCache = {
                data: tailors,
                expiresAt: now + 60 * 1000,
            };

            res.json(tailors);
        } catch (err) {
            res.status(500).json({ error: 'Failed to fetch tailors' });
        }
    });

    app.get('/api/tailors/:id', async (req, res) => {
        try {
            const tailor = await User.findOne({
                _id: req.params.id,
                role: 'tailor',
            })
                .select('-password')
                .populate(
                    'connectedShops',
                    'businessName fullName profileImage location city businessAddress storeDescription',
                );
            if (!tailor)
                return res.status(404).json({ error: 'Tailor not found' });
            res.json(tailor);
        } catch (err) {
            res.status(500).json({ error: 'Failed to fetch tailor profile' });
        }
    });

    app.post(
        '/api/tailors/:id/reviews',
        authenticateToken,
        async (req: any, res) => {
            try {
                const { rating, comment } = req.body;
                const numericRating = Number(rating);
                if (
                    !Number.isFinite(numericRating) ||
                    numericRating < 1 ||
                    numericRating > 5
                )
                    return res
                        .status(400)
                        .json({ error: 'Rating must be between 1 and 5' });

                if (!String(comment || '').trim()) {
                    return res
                        .status(400)
                        .json({ error: 'Comment is required' });
                }

                const user = await User.findById(req.user.userId);
                if (!user)
                    return res.status(404).json({ error: 'User not found' });

                const tailor = await User.findById(req.params.id);
                if (!tailor)
                    return res.status(404).json({ error: 'Tailor not found' });

                if (tailor._id.toString() === req.user.userId?.toString()) {
                    return res
                        .status(403)
                        .json({ error: 'You cannot review your own profile' });
                }

                tailor.reviews.push({
                    userName: user.fullName || user.email.split('@')[0],
                    rating: numericRating,
                    comment: String(comment).trim(),
                    date: new Date(),
                });
                await tailor.save();

                res.status(201).json({
                    message: 'Review submitted successfully',
                    reviews: tailor.reviews,
                });
            } catch (err) {
                res.status(500).json({ error: 'Failed to submit review' });
            }
        },
    );

    app.post(
        '/api/tailors/:id/connect',
        authenticateToken,
        async (req: any, res) => {
            try {
                if (req.user.role !== 'user') {
                    return res
                        .status(403)
                        .json({ error: 'Only users can connect with tailors' });
                }

                const tailor = await User.findOne({
                    _id: req.params.id,
                    role: 'tailor',
                }).select('_id');
                if (!tailor) {
                    return res.status(404).json({ error: 'Tailor not found' });
                }

                const user = await User.findById(req.user.userId);
                if (!user)
                    return res.status(404).json({ error: 'User not found' });

                const tailorId = req.params.id;
                const index = user.connectedTailors.findIndex(
                    (id: any) => id.toString() === tailorId,
                );

                if (index === -1) {
                    user.connectedTailors.push(tailorId as any);
                } else {
                    user.connectedTailors.splice(index, 1);
                }

                await user.save();
                res.json({ connectedTailors: user.connectedTailors });
            } catch (err) {
                res.status(500).json({ error: 'Server error' });
            }
        },
    );

    app.get('/api/shops', async (req, res) => {
        try {
            const geoQuery = buildGeoQuery(req.query);

            if (geoQuery) {
                const shops = await User.aggregate([
                    {
                        $geoNear: {
                            near: geoQuery.near,
                            distanceField: 'distance',
                            spherical: true,
                            maxDistance: geoQuery.maxDistance,
                            query: { role: 'seller' },
                        },
                    },
                    {
                        $project: {
                            password: 0,
                        },
                    },
                ]);

                return res.json(shops);
            }

            const shops = await User.find({ role: 'seller' }).select(
                '_id businessName businessAddress storeDescription profileImage locationLabel locationLatitude locationLongitude locationUpdatedAt',
            );
            res.json(shops);
        } catch (err) {
            res.status(500).json({ error: 'Server error' });
        }
    });

    app.get('/api/shops/:id', async (req, res) => {
        try {
            const shop = await User.findById(req.params.id).select('-password');
            if (!shop || shop.role !== 'seller') {
                return res.status(404).json({ error: 'Shop not found' });
            }

            const products = await Product.find({ sellerId: req.params.id });
            res.json({ shop, products });
        } catch (err) {
            res.status(500).json({ error: 'Server error' });
        }
    });

    app.post(
        '/api/shops/:id/connect',
        authenticateToken,
        async (req: any, res) => {
            try {
                const user = await User.findById(req.user.userId);
                if (!user)
                    return res.status(404).json({ error: 'User not found' });

                const shopId = req.params.id;
                const index = user.connectedShops.findIndex(
                    (id) => id.toString() === shopId,
                );

                if (index === -1) {
                    user.connectedShops.push(shopId as any);
                } else {
                    user.connectedShops.splice(index, 1);
                }

                await user.save();
                res.json({ connectedShops: user.connectedShops });
            } catch (err) {
                res.status(500).json({ error: 'Server error' });
            }
        },
    );

    app.post(
        '/api/products/:id/like',
        authenticateToken,
        async (req: any, res) => {
            try {
                if (req.user.role === 'seller') {
                    return res
                        .status(403)
                        .json({ error: 'Sellers cannot like products' });
                }

                const product = await Product.findById(req.params.id);
                if (!product)
                    return res.status(404).json({ error: 'Product not found' });

                const userId = req.user.userId;
                // Use string comparison to avoid ObjectId reference issues
                const index = product.likes.findIndex(
                    (id: any) => id.toString() === userId,
                );

                if (index === -1) {
                    // User hasn't liked yet, add them (Once per product)
                    product.likes.push(userId);
                } else {
                    // User already liked, remove it (Toggle)
                    product.likes.splice(index, 1);
                }

                await product.save();
                res.json({ likes: product.likes });
            } catch (err) {
                console.error('Like error:', err);
                res.status(500).json({ error: 'Server error' });
            }
        },
    );

    app.post(
        '/api/reviews/:id/like',
        authenticateToken,
        async (req: any, res) => {
            try {
                const review = await Review.findById(req.params.id);
                if (!review)
                    return res.status(404).json({ error: 'Review not found' });

                const userId = req.user.userId;
                const index = review.likes.findIndex(
                    (id: any) => id.toString() === userId,
                );

                if (index === -1) {
                    review.likes.push(userId);
                } else {
                    review.likes.splice(index, 1);
                }

                await review.save();
                res.json({ likes: review.likes });
            } catch (err) {
                res.status(500).json({ error: 'Server error' });
            }
        },
    );

    app.post(
        '/api/reviews/:id/reply',
        authenticateToken,
        async (req: any, res) => {
            try {
                const { comment } = req.body;
                const user = await User.findById(req.user.userId);
                if (!user)
                    return res.status(404).json({ error: 'User not found' });

                const review = await Review.findById(req.params.id);
                if (!review)
                    return res.status(404).json({ error: 'Review not found' });

                review.replies.push({
                    userId: user._id,
                    userName: user.fullName || user.email.split('@')[0],
                    userImage: user.profileImage,
                    comment,
                    createdAt: new Date(),
                });

                await review.save();
                res.status(201).json(review.replies[review.replies.length - 1]);
            } catch (err) {
                res.status(500).json({ error: 'Server error' });
            }
        },
    );

    app.post(
        '/api/generate-avatars',
        authenticateToken,
        async (req: any, res) => {
            try {
                const rawHfKey = process.env.HUGGINGFACE_API_KEY;
                if (!rawHfKey) {
                    return res.status(500).json({
                        error: 'HUGGINGFACE_API_KEY is not configured on the server.',
                    });
                }

                const hfKey = rawHfKey.trim();
                // Masking for safety, but showing enough to verify format
                const maskedKey =
                    hfKey.length > 8
                        ? `${hfKey.substring(0, 4)}...${hfKey.substring(hfKey.length - 4)}`
                        : '****';
                console.log(
                    `HF Key Debug: length=${hfKey.length}, masked=${maskedKey}, startsWithHf=${hfKey.startsWith('hf_')}`,
                );

                const { prompt } = req.body;
                const modelId = 'stabilityai/stable-diffusion-xl-base-1.0'; // Switched to SDXL for better compatibility with free inference tier

                console.log(
                    `Generating image for prompt: ${prompt} using ${modelId}`,
                );

                const hf = new HfInference(hfKey);
                const result = await hf.textToImage({
                    model: modelId,
                    inputs: prompt,
                });

                // result is a Blob in Node.js environment with this library
                const arrayBuffer = await (result as any).arrayBuffer();
                const buffer = Buffer.from(arrayBuffer);
                const base64 = buffer.toString('base64');
                const dataUrl = `data:image/jpeg;base64,${base64}`;

                res.json({ image: dataUrl });
            } catch (err: any) {
                console.error('Avatar Gen Exception:', err);

                let details = err.message;
                if (
                    err.message?.includes('Invalid username or password') ||
                    err.message?.includes('401')
                ) {
                    details =
                        "Hugging Face authentication failed (401). Please ensure your token is valid, starts with 'hf_', and has 'Read' or 'Write' permissions at huggingface.co/settings/tokens.";
                } else if (
                    err.message?.includes(
                        'depleted your monthly included credits',
                    )
                ) {
                    details =
                        "Hugging Face credits depleted. The current model (FLUX.1) requires a Pro subscription or pre-paid credits. Try switching to a standard model like 'runwayml/stable-diffusion-v1-5' or 'stabilityai/stable-diffusion-xl-base-1.0' for free inference.";
                } else if (err.response) {
                    try {
                        const errText = await err.response.text();
                        details = errText.substring(0, 200);
                    } catch (e) {
                        // ignore
                    }
                }

                res.status(500).json({
                    error: 'Internal server error during image generation',
                    details: details,
                });
            }
        },
    );

    app.post('/api/auth/signup', async (req, res) => {
        try {
            const { email, password, role, ...details } = req.body;

            if (!process.env.MONGODB_URI) {
                return res.status(500).json({
                    error: 'Server configuration error: Database URI is missing.',
                });
            }

            if (mongoose.connection.readyState !== 1) {
                return res.status(503).json({
                    error: 'Database not ready. Please try again in a few seconds.',
                });
            }

            // Check if user exists
            const existingUser = await User.findOne({ email });
            if (existingUser) {
                return res
                    .status(400)
                    .json({ error: 'Email already registered' });
            }

            // Hash password
            const hashedPassword = await bcrypt.hash(password, 10);
            const locationDocument = await buildLocationDocument(details);

            // Create user
            const newUser = new User({
                email,
                password: hashedPassword,
                role,
                ...details,
                ...locationDocument,
            });

            await newUser.save();

            // Generate JWT
            const token = jwt.sign(
                { userId: newUser._id, role: newUser.role },
                process.env.JWT_SECRET || 'default_secret',
                { expiresIn: '7d' },
            );

            res.status(201).json({
                token,
                user: {
                    id: newUser._id,
                    email: newUser.email,
                    role: newUser.role,
                },
            });
        } catch (err) {
            console.error('Signup error:', err);
            res.status(500).json({
                error: 'Internal server error during signup',
            });
        }
    });

    app.post('/api/auth/login', async (req, res) => {
        try {
            const { email, password, ...details } = req.body;
            console.log(`Login attempt for: ${email}`);

            if (!process.env.MONGODB_URI) {
                console.error('Login failed: MONGODB_URI is missing');
                return res.status(500).json({
                    error: 'Server configuration error: Database URI is missing. Please check your environment variables.',
                });
            }

            if (mongoose.connection.readyState !== 1) {
                console.error('Login failed: Database not connected');
                return res.status(503).json({
                    error: 'Database connection is not ready. Please wait a few seconds and try again.',
                });
            }

            const user = await User.findOne({ email });
            if (!user) {
                console.log(`Login failed: User not found for ${email}`);
                return res.status(400).json({ error: 'Invalid credentials' });
            }

            console.log(`User found, comparing passwords...`);
            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) {
                console.log(`Login failed: Password mismatch for ${email}`);
                return res.status(400).json({ error: 'Invalid credentials' });
            }

            const locationDocument = await buildLocationDocument(details);
            if (locationDocument.location || locationDocument.locationLabel) {
                await User.findByIdAndUpdate(user._id, locationDocument);
            }

            console.log(`Login successful for ${email}, signing token...`);
            const token = jwt.sign(
                { userId: user._id, role: user.role },
                process.env.JWT_SECRET || 'default_secret',
                { expiresIn: '7d' },
            );

            res.json({
                token,
                user: {
                    id: user._id,
                    email: user.email,
                    role: user.role,
                },
            });
        } catch (err) {
            console.error('Login error details:', err);
            res.status(500).json({
                error: 'Internal server error during login',
            });
        }
    });

    app.patch(
        '/api/user/location',
        authenticateToken,
        async (req: any, res) => {
            try {
                const locationDocument = await buildLocationDocument(req.body);

                if (
                    !locationDocument.location &&
                    !locationDocument.locationLabel
                ) {
                    return res.status(400).json({
                        error: 'Please provide a valid location or allow browser access.',
                    });
                }

                const user = await User.findByIdAndUpdate(
                    req.user.userId,
                    locationDocument,
                    { returnDocument: 'after' },
                ).select('-password');

                res.json(user);
            } catch (err) {
                console.error('Location update error:', err);
                res.status(500).json({ error: 'Server error' });
            }
        },
    );

    app.get('/api/user/try-ons', authenticateToken, async (req: any, res) => {
        try {
            const tryOns = await TryOn.find({ userId: req.user.userId })
                .populate('productId', 'name images')
                .sort({ createdAt: -1 });
            res.json(tryOns);
        } catch (err) {
            res.status(500).json({ error: 'Failed to fetch try-ons' });
        }
    });

    app.patch(
        '/api/try-on/:id/visibility',
        authenticateToken,
        async (req: any, res) => {
            try {
                const { visibility } = req.body;
                const tryOn = await TryOn.findOneAndUpdate(
                    { _id: req.params.id, userId: req.user.userId },
                    { visibility },
                    { returnDocument: 'after' },
                );
                if (!tryOn)
                    return res.status(404).json({ error: 'Try-on not found' });
                res.json(tryOn);
            } catch (err) {
                res.status(500).json({ error: 'Failed to update visibility' });
            }
        },
    );

    app.get('/api/product/:id/public-try-ons', async (req, res) => {
        try {
            const tryOns = await TryOn.find({
                productId: req.params.id,
                visibility: 'public',
            })
                .populate('userId', 'fullName profileImage')
                .limit(20)
                .sort({ createdAt: -1 });
            res.json(tryOns);
        } catch (err) {
            res.status(500).json({ error: 'Failed to fetch public try-ons' });
        }
    });

    app.post(
        '/api/try-on/:id/like',
        authenticateToken,
        async (req: any, res) => {
            try {
                const userId = req.user.userId;
                const tryOn = await TryOn.findById(req.params.id);

                if (!tryOn)
                    return res
                        .status(404)
                        .json({ error: 'Try-on result not found' });

                const likeIndex = tryOn.likes.indexOf(userId);
                if (likeIndex > -1) {
                    tryOn.likes.splice(likeIndex, 1);
                } else {
                    tryOn.likes.push(userId);
                }

                await tryOn.save();
                res.json({ likes: tryOn.likes });
            } catch (err) {
                res.status(500).json({ error: 'Server error' });
            }
        },
    );

    app.get(
        '/api/admin/connections',
        authenticateToken,
        async (req: any, res) => {
            try {
                const sellerId = req.user.userId;
                const connections = await User.find({
                    connectedShops: sellerId,
                }).select(
                    'fullName email phoneNumber profileImage createdAt connectedShops',
                );
                res.json(connections);
            } catch (err) {
                res.status(500).json({ error: 'Server error' });
            }
        },
    );

    app.get(
        '/api/tailor/connections',
        authenticateToken,
        async (req: any, res) => {
            try {
                const tailor = await User.findById(req.user.userId).select(
                    'role',
                );
                if (!tailor || tailor.role !== 'tailor') {
                    return res.status(403).json({ error: 'Unauthorized' });
                }

                const connections = await User.find({
                    role: 'user',
                    connectedTailors: req.user.userId,
                }).select('fullName email phoneNumber profileImage createdAt');

                res.json(connections);
            } catch (err) {
                res.status(500).json({ error: 'Server error' });
            }
        },
    );

    app.get('/api/admin/try-ons', authenticateToken, async (req: any, res) => {
        try {
            // Check if user is seller (admin in this context)
            const user = await User.findById(req.user.userId);
            if (!user || user.role !== 'seller') {
                return res.status(403).json({ error: 'Unauthorized' });
            }

            const tryOns = await TryOn.find()
                .populate('userId', 'fullName email')
                .populate('productId', 'name')
                .sort({ createdAt: -1 });

            // Apply privacy logic: hide images for private try-ons
            const sanitizedTryOns = tryOns.map((to) => {
                const doc = to.toObject();
                if (doc.visibility === 'private') {
                    doc.resultImage = null;
                    doc.userImage = null;
                    doc.fabricImage = null;
                    doc.isPrivate = true;
                } else {
                    doc.isPrivate = false;
                }
                return doc;
            });

            res.json(sanitizedTryOns);
        } catch (err) {
            res.status(500).json({ error: 'Failed to fetch admin try-ons' });
        }
    });

    // Tailor Dashboard Routes
    app.post(
        '/api/tailor/network/connect',
        authenticateToken,
        async (req: any, res) => {
            try {
                const { sellerId } = req.body;
                const user = await User.findById(req.user.userId);
                if (!user)
                    return res.status(404).json({ error: 'User not found' });

                if (!user.connectedShops.includes(sellerId)) {
                    user.connectedShops.push(sellerId);
                    await user.save();
                }

                const updatedUser = await User.findById(req.user.userId)
                    .select('-password')
                    .populate(
                        'connectedShops',
                        'businessName storeDescription profileImage businessAddress',
                    );

                res.json(updatedUser);
            } catch (err) {
                res.status(500).json({ error: 'Server error' });
            }
        },
    );

    app.post(
        '/api/tailor/network/disconnect',
        authenticateToken,
        async (req: any, res) => {
            try {
                const { sellerId } = req.body;
                const user = await User.findById(req.user.userId);
                if (!user)
                    return res.status(404).json({ error: 'User not found' });

                user.connectedShops = user.connectedShops.filter(
                    (id) => id.toString() !== sellerId,
                );
                await user.save();

                const updatedUser = await User.findById(req.user.userId)
                    .select('-password')
                    .populate(
                        'connectedShops',
                        'businessName storeDescription profileImage businessAddress',
                    );

                res.json(updatedUser);
            } catch (err) {
                res.status(500).json({ error: 'Server error' });
            }
        },
    );

    app.get('/api/tailor/orders', authenticateToken, async (req: any, res) => {
        try {
            const orders = await StitchingOrder.find({
                tailorId: req.user.userId,
            })
                .populate('customerId', 'fullName email profileImage')
                .sort({ createdAt: -1 });
            res.json(orders);
        } catch (err) {
            res.status(500).json({ error: 'Failed to fetch orders' });
        }
    });

    app.patch(
        '/api/tailor/orders/:id/status',
        authenticateToken,
        async (req: any, res) => {
            try {
                const { status } = req.body;
                const order = await StitchingOrder.findOneAndUpdate(
                    { _id: req.params.id, tailorId: req.user.userId },
                    { status, updatedAt: Date.now() },
                    { returnDocument: 'after' },
                );
                if (!order)
                    return res.status(404).json({ error: 'Order not found' });
                res.json(order);
            } catch (err) {
                res.status(500).json({ error: 'Failed to update status' });
            }
        },
    );

    app.patch(
        '/api/tailor/profile',
        authenticateToken,
        async (req: any, res) => {
            try {
                const allowedFields = [
                    'bio',
                    'specialization',
                    'experience',
                    'fullAddress',
                    'city',
                    'state',
                    'pincode',
                    'profileImage',
                    'fullName',
                ];
                const updates: any = {};

                allowedFields.forEach((field) => {
                    if (req.body[field] !== undefined) {
                        updates[field] = req.body[field];
                    }
                });

                const user = await User.findByIdAndUpdate(
                    req.user.userId,
                    { $set: updates },
                    { returnDocument: 'after' },
                )
                    .select('-password')
                    .populate(
                        'connectedShops',
                        'businessName storeDescription profileImage businessAddress',
                    );

                if (!user)
                    return res.status(404).json({ error: 'User not found' });
                res.json(user);
            } catch (err) {
                console.error('Profile update error:', err);
                res.status(500).json({ error: 'Failed to update profile' });
            }
        },
    );

    app.patch(
        '/api/tailor/settings',
        authenticateToken,
        async (req: any, res) => {
            try {
                const {
                    availability,
                    serviceOptions,
                    isAvailable,
                    serviceNotes,
                } = req.body;
                const updates: any = {};
                if (availability !== undefined)
                    updates.availability = availability;
                if (serviceOptions !== undefined)
                    updates.serviceOptions = serviceOptions;
                if (isAvailable !== undefined)
                    updates.isAvailable = isAvailable;
                if (serviceNotes !== undefined)
                    updates.serviceNotes = serviceNotes;

                const user = await User.findByIdAndUpdate(
                    req.user.userId,
                    { $set: updates },
                    { returnDocument: 'after' },
                )
                    .select('-password')
                    .populate(
                        'connectedShops',
                        'businessName storeDescription profileImage businessAddress',
                    );

                if (!user)
                    return res.status(404).json({ error: 'User not found' });
                res.json(user);
            } catch (err) {
                console.error('Settings update error:', err);
                res.status(500).json({ error: 'Failed to update settings' });
            }
        },
    );

    app.patch(
        '/api/tailor/pricing',
        authenticateToken,
        async (req: any, res) => {
            try {
                const { pricing } = req.body;
                const user = await User.findByIdAndUpdate(
                    req.user.userId,
                    { pricing },
                    { returnDocument: 'after' },
                );
                res.json(user);
            } catch (err) {
                res.status(500).json({ error: 'Failed to update pricing' });
            }
        },
    );

    app.post(
        '/api/tailor/portfolio',
        authenticateToken,
        async (req: any, res) => {
            try {
                const { image, description } = req.body;
                const user = await User.findByIdAndUpdate(
                    req.user.userId,
                    { $push: { portfolio: { image, description } } },
                    { returnDocument: 'after' },
                );
                res.json(user);
            } catch (err) {
                res.status(500).json({ error: 'Failed to add portfolio item' });
            }
        },
    );

    app.delete(
        '/api/tailor/portfolio/:id',
        authenticateToken,
        async (req: any, res) => {
            try {
                const user = await User.findByIdAndUpdate(
                    req.user.userId,
                    { $pull: { portfolio: { _id: req.params.id } } },
                    { returnDocument: 'after' },
                );
                res.json(user);
            } catch (err) {
                res.status(500).json({
                    error: 'Failed to delete portfolio item',
                });
            }
        },
    );

    // Vite middleware for development
    if (process.env.NODE_ENV !== 'production') {
        const vite = await createViteServer({
            server: { middlewareMode: true },
            appType: 'spa',
        });
        app.use(vite.middlewares);
    } else {
        const distPath = path.join(process.cwd(), 'dist');
        app.use(express.static(distPath));
        app.get('*', (req, res) => {
            res.sendFile(path.join(distPath, 'index.html'));
        });
    }

    app.listen(PORT, '0.0.0.0', () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
}

startServer();
