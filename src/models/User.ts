import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['user', 'seller', 'tailor'], default: 'user' },
    fullName: { type: String },
    profileImage: {
        type: String,
        default: 'https://picsum.photos/seed/user/200/200',
    },

    // Seller Specific
    businessName: { type: String },
    businessAddress: { type: String },
    phoneNumber: { type: String },
    storeDescription: { type: String },
    shopBanners: { type: [String], default: [] },
    creditsPerNewUser: { type: Number, default: 10 },
    totalCredits: { type: Number, default: 1000 },
    connectedShops: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    connectedTailors: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],

    // Tailor Specific
    specialization: { type: [String], default: [] },
    experience: { type: Number },
    city: { type: String },
    state: { type: String },
    pincode: { type: String },
    fullAddress: { type: String },
    locationLabel: { type: String },
    location: {
        type: {
            type: String,
            enum: ['Point'],
            default: 'Point',
        },
        coordinates: {
            type: [Number],
            default: [0, 0],
        },
    },
    locationLatitude: { type: Number },
    locationLongitude: { type: Number },
    locationUpdatedAt: { type: Date },
    bio: { type: String },
    isAvailable: { type: Boolean, default: true },
    serviceNotes: { type: String },
    pricing: [
        {
            category: { type: String },
            price: { type: Number },
        },
    ],
    portfolio: [
        {
            image: { type: String },
            description: { type: String },
        },
    ],
    availability: {
        workingDays: {
            type: [String],
            default: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        },
        workingHours: {
            start: { type: String, default: '09:00' },
            end: { type: String, default: '18:00' },
        },
        orderCapacity: { type: Number, default: 10 },
    },
    serviceOptions: {
        homePickup: { type: Boolean, default: false },
        deliverySupport: { type: Boolean, default: false },
        acceptsUrgent: { type: Boolean, default: false },
    },
    reviews: [
        {
            userName: { type: String },
            rating: { type: Number, min: 1, max: 5 },
            comment: { type: String },
            date: { type: Date, default: Date.now },
        },
    ],

    // Avatar System
    avatarSourceImages: {
        frontPortrait: { type: String },
        fullBodyStanding: { type: String },
        sideProfile: { type: String },
    },
    base_avatar_standing: { type: String },
    base_avatar_sitting: { type: String },

    createdAt: { type: Date, default: Date.now },
});

UserSchema.index({ location: '2dsphere' });

export const User = mongoose.model('User', UserSchema);
