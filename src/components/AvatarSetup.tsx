import React, { useState } from 'react';
import {
    Camera,
    Upload,
    Sparkles,
    CheckCircle2,
    AlertCircle,
    Loader2,
    RefreshCw,
    Trash2,
} from 'lucide-react';
import { cn } from '../lib/utils';
import {
    generateUserAvatars,
    AvatarSourceImages,
    deleteUserAvatar,
} from '../services/aiAvatarService';
import { motion, AnimatePresence } from 'motion/react';

interface AvatarSetupProps {
    user: any;
    onUpdate: (updatedUser: any) => void;
}

export default function AvatarSetup({ user, onUpdate }: AvatarSetupProps) {
    const [sources, setSources] = useState<AvatarSourceImages>(
        user?.avatarSourceImages || {
            frontPortrait: '',
        },
    );
    const [generating, setGenerating] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleImageUpload =
        (type: keyof AvatarSourceImages) =>
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const file = e.target.files?.[0];
            if (!file) return;

            if (file.size > 5 * 1024 * 1024) {
                setError('File too large. Max 5MB.');
                return;
            }

            const reader = new FileReader();
            reader.onloadend = () => {
                setSources((prev) => ({
                    ...prev,
                    [type]: reader.result as string,
                }));
            };
            reader.readAsDataURL(file);
        };

    const startGeneration = async () => {
        if (!sources.frontPortrait) {
            setError('Please upload a clear front-facing portrait.');
            return;
        }

        setGenerating(true);
        setError(null);

        try {
            const avatars = await generateUserAvatars(sources, user);

            // Update user state with the generated avatar
            const updatedUser = {
                ...user,
                avatarSourceImages: sources,
                base_avatar_standing: avatars.base_avatar_standing,
                base_avatar_sitting: avatars.base_avatar_sitting,
            };
            onUpdate(updatedUser);
        } catch (err: any) {
            console.error('Avatar Gen Error:', err);
            setError(
                err.message || 'An error occurred during avatar generation.',
            );
        } finally {
            setGenerating(false);
        }
    };

    const handleDeleteAvatar = async () => {
        if (!user?.base_avatar_standing) return;

        setDeleting(true);
        setError(null);

        try {
            await deleteUserAvatar();

            // Update user state to clear avatar data
            const updatedUser = {
                ...user,
                avatarSourceImages: undefined,
                base_avatar_standing: undefined,
                base_avatar_sitting: undefined,
            };
            onUpdate(updatedUser);

            // Clear local sources state
            setSources({
                frontPortrait: '',
                fullBodyStanding: '',
                sideProfile: '',
            });
        } catch (err: any) {
            console.error('Avatar Delete Error:', err);
            setError(
                err.message || 'An error occurred while deleting the avatar.',
            );
        } finally {
            setDeleting(false);
        }
    };

    const isReadyToGenerate = !!sources.frontPortrait;

    return (
        <div className="space-y-12">
            <div className="flex items-center justify-between border-b border-white/5 pb-6">
                <div>
                    <h2 className="text-3xl font-bold font-display text-white">
                        AI Virtual Avatar
                    </h2>
                    <p className="text-text-dim text-sm mt-1">
                        Create your reusable digital twin for virtual try-ons.
                    </p>
                </div>
                {!user?.base_avatar_standing && (
                    <div className="px-4 py-2 bg-amber-500/10 border border-amber-500/20 rounded-full flex items-center gap-2">
                        <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                        <span className="text-[10px] font-bold text-amber-500 uppercase tracking-widest">
                            Setup Required
                        </span>
                    </div>
                )}
            </div>

            {/* Upload / Preview Section */}
            <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                    <h3 className="text-sm font-bold uppercase tracking-[4px] text-rose-500/70">
                        Upload Front Portrait
                    </h3>
                    <p className="text-text-dim text-xs">
                        Upload a clear front-facing portrait to preserve
                        identity.
                    </p>
                    <UploadCard
                        label="Front Portrait"
                        desc="Clear, straight-facing portrait"
                        image={sources.frontPortrait}
                        onUpload={handleImageUpload('frontPortrait')}
                        icon={Camera}
                    />
                </div>
                <div className="space-y-4">
                    <h3 className="text-sm font-bold uppercase tracking-[4px] text-white/70">
                        Generated Avatar
                    </h3>
                    {user?.base_avatar_standing ? (
                        <div className="rounded-3xl border border-white/10 overflow-hidden bg-black/5 p-4">
                            <img
                                src={user.base_avatar_standing}
                                alt="Generated Avatar"
                                className="w-full h-full object-cover rounded-3xl"
                            />
                        </div>
                    ) : (
                        <div className="rounded-3xl border border-white/10 bg-black/5 h-80 flex items-center justify-center text-text-dim">
                            Your generated avatar preview will appear here.
                        </div>
                    )}
                </div>
            </div>

            {/* Action Area */}
            <div className="flex flex-col items-center py-8">
                {error && (
                    <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 text-xs font-bold uppercase tracking-widest flex items-center gap-3">
                        <AlertCircle className="w-5 h-5" />
                        {error}
                    </div>
                )}

                {generating ? (
                    <div className="text-center space-y-6 max-w-md">
                        <div className="relative w-20 h-20 mx-auto">
                            <Loader2 className="w-full h-full text-accent animate-spin" />
                            <Sparkles className="absolute inset-4 text-accent/40 animate-pulse" />
                        </div>
                        <div>
                            <h4 className="text-white font-bold text-lg mb-2">
                                Creating Your Avatar...
                            </h4>
                            <p className="text-text-dim text-xs leading-relaxed">
                                Step 1: Reading all 3 reference images...
                                <br />
                                Step 2: Preserving your identity features...
                                <br />
                                Step 3: Generating one avatar output...
                            </p>
                        </div>
                    </div>
                ) : (
                    <button
                        onClick={startGeneration}
                        disabled={!isReadyToGenerate}
                        className={cn(
                            'group relative px-12 py-5 rounded-2xl text-sm font-bold uppercase tracking-[4px] transition-all flex items-center gap-3',
                            isReadyToGenerate
                                ? 'bg-accent text-white accent-glow hover:scale-105 active:scale-95'
                                : 'bg-white/5 text-text-dim cursor-not-allowed grayscale',
                        )}
                    >
                        <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                        {user?.base_avatar_standing
                            ? 'Regenerate Avatar'
                            : 'Generate Avatar'}
                    </button>
                )}
            </div>

            {/* Results Section */}
            {user?.base_avatar_standing && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="pt-12 border-t border-white/5"
                >
                    <h3 className="text-xl font-bold text-white mb-8 flex items-center gap-3">
                        <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                        Generated Avatar
                    </h3>
                    <div className="max-w-md">
                        <AvatarPreview
                            label="Primary Avatar"
                            image={
                                user?.base_avatar_standing ||
                                user?.base_avatar_sitting
                            }
                            tag="base_avatar_standing"
                        />
                        <div className="mt-6 flex justify-center">
                            <button
                                onClick={handleDeleteAvatar}
                                disabled={deleting}
                                className={cn(
                                    'px-6 py-3 rounded-xl text-sm font-bold uppercase tracking-wider transition-all flex items-center gap-2',
                                    deleting
                                        ? 'bg-red-500/20 text-red-400 cursor-not-allowed'
                                        : 'bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 hover:border-red-500/40',
                                )}
                            >
                                {deleting ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    <Trash2 className="w-4 h-4" />
                                )}
                                {deleting ? 'Deleting...' : 'Delete Avatar'}
                            </button>
                        </div>
                    </div>
                </motion.div>
            )}
        </div>
    );
}

function UploadCard({ label, desc, image, onUpload, icon: Icon }: any) {
    return (
        <div className="p-6 bg-black/5 border border-white/10 rounded-3xl group transition-all hover:bg-white/10">
            <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-accent/20 rounded-xl text-accent">
                    <Icon className="w-4 h-4" />
                </div>
                <span className="text-white font-bold text-sm tracking-tight">
                    {label}
                </span>
            </div>

            <div className="relative aspect-3/4 rounded-2xl border-2 border-dashed border-white/10 overflow-hidden flex flex-col items-center justify-center gap-3 bg-black/20 group-hover:border-accent/40 transition-colors">
                {image ? (
                    <>
                        <img
                            src={image}
                            alt={label}
                            className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <label className="cursor-pointer p-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-full text-white">
                                <RefreshCw className="w-6 h-6" />
                                <input
                                    type="file"
                                    onChange={onUpload}
                                    accept="image/*"
                                    className="hidden"
                                />
                            </label>
                        </div>
                    </>
                ) : (
                    <label className="cursor-pointer w-full h-full flex flex-col items-center justify-center gap-2 p-6 text-center">
                        <Upload className="w-10 h-10 text-text-dim group-hover:text-accent transition-colors" />
                        <p className="text-text-dim text-[10px] uppercase font-bold tracking-widest">
                            {desc}
                        </p>
                        <input
                            type="file"
                            onChange={onUpload}
                            accept="image/*"
                            className="hidden"
                        />
                    </label>
                )}
            </div>
        </div>
    );
}

function AvatarPreview({ label, image, tag }: any) {
    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">
                    {label}
                </span>
                <span className="px-2 py-1 bg-white/5 rounded text-[8px] font-mono text-text-dim border border-white/5">
                    {tag}
                </span>
            </div>
            <div className="aspect-3/4 rounded-3xl border border-white/10 overflow-hidden bg-black/40">
                <img
                    src={image}
                    alt={label}
                    className="w-full h-full object-cover scale-105"
                />
            </div>
        </div>
    );
}
