import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
    X,
    Sparkles,
    Loader2,
    CheckCircle2,
    AlertCircle,
    ChevronRight,
    Shirt,
    Scissors,
} from 'lucide-react';
import { performTryOn } from '../services/aiAvatarService';
import { cn } from '../lib/utils';

interface TryOnModalProps {
    isOpen: boolean;
    onClose: () => void;
    product: any;
    user: any;
    onSuccess?: () => void;
}

const clothingTypes = [
    'Shirt',
    'Kurtis',
    'Dresses',
    'Pants',
    'Trousers',
    'Jacket',
    'Suit',
];

export default function TryOnModal({
    isOpen,
    onClose,
    product,
    user,
    onSuccess,
}: TryOnModalProps) {
    const [selectedUserImage, setSelectedUserImage] = useState<string>('');
    const [selectedClothingType, setSelectedClothingType] =
        useState<string>('');
    const [generating, setGenerating] = useState(false);
    const [result, setResult] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const userImages = [
        { label: 'Portrait', url: user?.avatarSourceImages?.frontPortrait },
        { label: 'Full Body', url: user?.avatarSourceImages?.fullBodyStanding },
        { label: 'Profile', url: user?.avatarSourceImages?.sideProfile },
        { label: 'AI Standing', url: user?.base_avatar_standing },
        { label: 'AI Sitting', url: user?.base_avatar_sitting },
    ].filter((img) => img.url);

    useEffect(() => {
        if (isOpen) {
            setResult(null);
            setError(null);
            setSelectedClothingType(
                product.suitableFor?.[0] || clothingTypes[0],
            );
        }
    }, [isOpen, product]);

    const handleTryOn = async () => {
        if (!selectedUserImage) {
            setError('Please select a physical or AI image of yourself.');
            return;
        }

        setGenerating(true);
        setError(null);

        try {
            // 1. Convert fabric image to base64 if it's a URL
            const fabricImageUrl = product.images[0];
            const fabricBase64 = await fetchImageAsBase64(fabricImageUrl);

            // 2. Perform AI Try-On
            const generatedImage = await performTryOn(
                selectedUserImage,
                fabricBase64,
                selectedClothingType,
                product._id,
            );

            // 3. Save to backend

            setResult(generatedImage);
            if (onSuccess) onSuccess();
        } catch (err: any) {
            console.error('Try-on Error:', err);
            setError(err.message || 'Something went wrong.');
        } finally {
            setGenerating(false);
        }
    };

    const fetchImageAsBase64 = async (url: string): Promise<string> => {
        const res = await fetch(url);
        const blob = await res.blob();
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
        });
    };

    const toggleVisibility = async (
        tryOnId: string,
        currentVisibility: string,
    ) => {
        const newVisibility =
            currentVisibility === 'public' ? 'private' : 'public';
        try {
            const token = localStorage.getItem('stitch_token');
            await fetch(`/api/try-on/${tryOnId}/visibility`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ visibility: newVisibility }),
            });
            // Handle UI feedback if needed
        } catch (err) {
            console.error('Visibility toggle error:', err);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
                className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />

            <motion.div
                initial={{ scale: 0.95, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.95, opacity: 0, y: 20 }}
                className="relative bg-immersive border border-white/10 rounded-[2.5rem] shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col"
            >
                <div className="p-8 border-b border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-accent/20 rounded-xl">
                            <Sparkles className="w-6 h-6 text-accent" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-white font-display">
                                Virtual Dressing Room
                            </h2>
                            <p className="text-text-dim text-xs uppercase tracking-widest font-bold mt-1">
                                StitchAI Real-Time Fabric Rendering
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-white/5 rounded-full transition-colors"
                    >
                        <X className="w-6 h-6 text-white/50" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-8 space-y-12">
                    {result ? (
                        <div className="flex flex-col items-center text-center animate-in fade-in zoom-in duration-500">
                            <div className="w-full max-w-md aspect-[3/4] rounded-3xl overflow-hidden glass-border shadow-2xl relative group mb-8">
                                <img
                                    src={result}
                                    alt="Result"
                                    className="w-full h-full object-cover"
                                />
                                <div className="absolute top-4 right-4 px-4 py-2 bg-accent text-white text-[10px] font-bold rounded-full accent-glow uppercase tracking-widest">
                                    Try-On Successful
                                </div>
                            </div>
                            <h3 className="text-2xl font-bold text-white mb-2 font-display uppercase tracking-tight">
                                Your Custom Masterpiece.
                            </h3>
                            <p className="text-text-dim text-sm max-w-sm mb-8">
                                Generated with {selectedClothingType} cut in{' '}
                                {product.name}. Check your profile to manage
                                visibility.
                            </p>
                            <div className="flex gap-4">
                                <button
                                    onClick={() => setResult(null)}
                                    className="px-8 py-4 glass-border rounded-xl text-xs font-bold uppercase tracking-widest text-white hover:bg-white/5"
                                >
                                    Try Another Pose
                                </button>
                                <button
                                    onClick={onClose}
                                    className="px-10 py-4 bg-accent text-white rounded-xl text-xs font-bold uppercase tracking-widest accent-glow"
                                >
                                    Done
                                </button>
                            </div>
                        </div>
                    ) : (
                        <>
                            {/* Step 1: Select User Image */}
                            <section>
                                <div className="flex items-center gap-2 mb-6">
                                    <div className="w-6 h-6 rounded-full bg-accent/20 text-accent flex items-center justify-center text-[10px] font-bold">
                                        1
                                    </div>
                                    <h3 className="text-sm font-bold text-white uppercase tracking-widest">
                                        Select Your Photo / Avatar
                                    </h3>
                                </div>
                                <div className="grid grid-cols-3 sm:grid-cols-5 gap-4">
                                    {userImages.map((img, i) => (
                                        <button
                                            key={i}
                                            onClick={() =>
                                                setSelectedUserImage(img.url)
                                            }
                                            className={cn(
                                                'group relative aspect-[3/4] rounded-2xl overflow-hidden glass-border transition-all',
                                                selectedUserImage === img.url
                                                    ? 'ring-2 ring-accent ring-offset-4 ring-offset-immersive'
                                                    : 'opacity-50 grayscale hover:opacity-100 hover:grayscale-0',
                                            )}
                                        >
                                            <img
                                                src={img.url}
                                                alt={img.label}
                                                className="w-full h-full object-cover"
                                            />
                                            <div className="absolute inset-x-0 bottom-0 p-2 bg-black/60 backdrop-blur-sm text-[8px] font-bold text-white text-center uppercase tracking-tighter">
                                                {img.label}
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </section>

                            {/* Step 2: Selected Fabric & Clothing Type */}
                            <div className="grid md:grid-cols-2 gap-12">
                                <section>
                                    <div className="flex items-center gap-2 mb-6">
                                        <div className="w-6 h-6 rounded-full bg-accent/20 text-accent flex items-center justify-center text-[10px] font-bold">
                                            2
                                        </div>
                                        <h3 className="text-sm font-bold text-white uppercase tracking-widest">
                                            Selected Fabric
                                        </h3>
                                    </div>
                                    <div className="aspect-video rounded-3xl overflow-hidden glass-border relative group">
                                        <img
                                            src={product.images[0]}
                                            alt={product.name}
                                            className="w-full h-full object-cover"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-6">
                                            <div>
                                                <p className="text-[10px] font-bold text-accent uppercase tracking-[2px] mb-1">
                                                    {product.fabricType}
                                                </p>
                                                <p className="text-white font-bold">
                                                    {product.name}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </section>

                                <section>
                                    <div className="flex items-center gap-2 mb-6">
                                        <div className="w-6 h-6 rounded-full bg-accent/20 text-accent flex items-center justify-center text-[10px] font-bold">
                                            3
                                        </div>
                                        <h3 className="text-sm font-bold text-white uppercase tracking-widest">
                                            Choose Clothing Type
                                        </h3>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        {clothingTypes.map((type) => (
                                            <button
                                                key={type}
                                                onClick={() =>
                                                    setSelectedClothingType(
                                                        type,
                                                    )
                                                }
                                                className={cn(
                                                    'px-4 py-4 rounded-xl text-[10px] font-bold uppercase tracking-widest border transition-all text-left flex items-center justify-between',
                                                    selectedClothingType ===
                                                        type
                                                        ? 'bg-accent border-accent text-white accent-glow'
                                                        : 'border-white/10 text-text-dim hover:border-white/30 hover:text-white',
                                                )}
                                            >
                                                {type}
                                                {selectedClothingType ===
                                                type ? (
                                                    <CheckCircle2 className="w-4 h-4" />
                                                ) : (
                                                    <ChevronRight className="w-4 h-4 opacity-20" />
                                                )}
                                            </button>
                                        ))}
                                    </div>
                                </section>
                            </div>
                        </>
                    )}

                    {error && (
                        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 text-xs font-bold uppercase tracking-widest flex items-center gap-3">
                            <AlertCircle className="w-5 h-5" />
                            {error}
                        </div>
                    )}
                </div>

                {!result && (
                    <div className="p-8 border-t border-white/5 bg-white/[0.02]">
                        <button
                            onClick={handleTryOn}
                            disabled={generating || !selectedUserImage}
                            className="w-full py-6 bg-accent text-white rounded-2xl text-sm font-bold uppercase tracking-[4px] accent-glow hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:grayscale"
                        >
                            {generating ? (
                                <>
                                    <Loader2 className="w-6 h-6 animate-spin" />
                                    Stitching Fabric...
                                </>
                            ) : (
                                <>
                                    <Sparkles className="w-6 h-6" />
                                    Generate Try-On Image
                                </>
                            )}
                        </button>
                    </div>
                )}
            </motion.div>
        </div>
    );
}
