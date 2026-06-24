import mongoose from 'mongoose';

const tryOnSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    userName: { type: String, required: true }, // Added userName
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true,
    },
    productName: { type: String, required: true }, // Added productName
    sellerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Seller',
        required: true,
    }, // Added sellerId
    userImage: { type: String, required: true }, // The reference image used
    fabricImage: { type: String, required: true }, // The fabric image used
    resultImage: { type: String, required: true }, // The generated AI image
    clothingType: { type: String, required: true }, // e.g., shirt, pants, jacket
    visibility: {
        type: String,
        enum: ['public', 'private'],
        default: 'private',
    },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    createdAt: { type: Date, default: Date.now },
});

export const TryOn =
    mongoose.models.TryOn || mongoose.model('TryOn', tryOnSchema);
