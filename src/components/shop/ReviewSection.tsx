import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Star, Send, MessageSquare } from 'lucide-react';

interface Review {
    _id: string;
    productId: string;
    userId: string;
    userName: string;
    userImage: string;
    rating: number;
    comment: string;
    likes: string[];
    createdAt: string;
}

interface ReviewSectionProps {
    productId: string;
    userId?: string;
    onReviewSubmitted?: () => void;
}

export default function ReviewSection({
    productId,
    userId,
    onReviewSubmitted,
}: ReviewSectionProps) {
    const [reviews, setReviews] = useState<Review[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchReviews();
    }, [productId]);

    const fetchReviews = async () => {
        try {
            const res = await fetch(`/api/reviews/product/${productId}`);
            if (res.ok) {
                const data = await res.json();
                setReviews(data);
            }
        } catch (err) {
            console.error('Error fetching reviews:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmitReview = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!userId || !comment.trim()) return;

        setSubmitting(true);
        try {
            const token = localStorage.getItem('stitch_token');
            const res = await fetch('/api/reviews', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    productId,
                    rating,
                    comment,
                }),
            });

            if (res.ok) {
                setComment('');
                setRating(5);
                setShowForm(false);
                fetchReviews();
                onReviewSubmitted?.();
            }
        } catch (err) {
            console.error('Error submitting review:', err);
        } finally {
            setSubmitting(false);
        }
    };

    const averageRating =
        reviews.length > 0
            ? (
                  reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
              ).toFixed(1)
            : 0;

    if (loading) {
        return (
            <div className="py-8 text-center">
                <p className="text-text-secondary">Loading reviews...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Reviews Summary */}
            <div className="flex flex-col md:flex-row md:items-center gap-8 p-6 bg-white rounded-xl border border-border-subtle">
                <div className="flex-shrink-0 text-center">
                    <div className="text-4xl font-black text-text-primary">
                        {averageRating}
                    </div>
                    <div className="flex justify-center mt-2">
                        {[...Array(5)].map((_, i) => (
                            <Star
                                key={i}
                                className={`w-4 h-4 ${
                                    i < Math.round(Number(averageRating))
                                        ? 'fill-accent text-accent'
                                        : 'text-border-subtle'
                                }`}
                            />
                        ))}
                    </div>
                    <p className="text-xs text-text-secondary mt-2 font-semibold">
                        Based on {reviews.length} reviews
                    </p>
                </div>

                <div className="flex-1">
                    {userId && !showForm && (
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => setShowForm(true)}
                            className="w-full px-6 py-3 bg-accent text-white rounded-lg font-bold uppercase tracking-wide text-sm hover:bg-accent-hover transition-all"
                        >
                            Write a Review
                        </motion.button>
                    )}
                </div>
            </div>

            {/* Review Form */}
            {showForm && userId && (
                <motion.form
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-6 bg-accent/5 rounded-xl border border-accent/20 space-y-4"
                    onSubmit={handleSubmitReview}
                >
                    <div>
                        <label className="block text-sm font-bold text-text-primary mb-3">
                            Rating
                        </label>
                        <div className="flex gap-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <motion.button
                                    key={star}
                                    type="button"
                                    whileHover={{ scale: 1.2 }}
                                    onClick={() => setRating(star)}
                                    className="transition-transform"
                                >
                                    <Star
                                        className={`w-8 h-8 ${
                                            star <= rating
                                                ? 'fill-accent text-accent'
                                                : 'text-border-subtle'
                                        }`}
                                    />
                                </motion.button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-text-primary mb-2">
                            Your Review
                        </label>
                        <textarea
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder="Share your experience with this product..."
                            className="w-full p-3 border border-border-subtle rounded-lg focus:outline-none focus:ring-2 focus:ring-accent text-text-primary placeholder:text-placeholder"
                            rows={4}
                            required
                        />
                    </div>

                    <div className="flex gap-3">
                        <motion.button
                            type="submit"
                            disabled={submitting}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="px-6 py-2 bg-accent text-white rounded-lg font-bold uppercase tracking-wide text-sm hover:bg-accent-hover transition-all disabled:opacity-50"
                        >
                            {submitting ? 'Submitting...' : 'Submit Review'}
                        </motion.button>
                        <button
                            type="button"
                            onClick={() => {
                                setShowForm(false);
                                setComment('');
                                setRating(5);
                            }}
                            className="px-6 py-2 bg-gray-200 text-text-primary rounded-lg font-bold uppercase tracking-wide text-sm hover:bg-gray-300 transition-all"
                        >
                            Cancel
                        </button>
                    </div>
                </motion.form>
            )}

            {/* Reviews List */}
            <div className="space-y-4">
                {reviews.length === 0 ? (
                    <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-border-subtle">
                        <MessageSquare className="w-10 h-10 mx-auto text-text-muted/30 mb-3" />
                        <p className="text-text-secondary font-semibold">
                            No reviews yet. Be the first to review!
                        </p>
                    </div>
                ) : (
                    reviews.map((review, index) => (
                        <motion.div
                            key={review._id}
                            initial={{ opacity: 0, y: 10 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            viewport={{ once: true }}
                            className="p-4 bg-white rounded-lg border border-border-subtle hover:shadow-premium-soft transition-all"
                        >
                            <div className="flex items-start gap-4">
                                <img
                                    src={
                                        review.userImage ||
                                        'https://picsum.photos/seed/user/40/40'
                                    }
                                    alt={review.userName}
                                    className="w-10 h-10 rounded-full object-cover"
                                />

                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between gap-2 mb-2">
                                        <h4 className="font-bold text-text-primary">
                                            {review.userName}
                                        </h4>
                                        <div className="flex gap-1">
                                            {[...Array(5)].map((_, i) => (
                                                <Star
                                                    key={i}
                                                    className={`w-3.5 h-3.5 ${
                                                        i < review.rating
                                                            ? 'fill-accent text-accent'
                                                            : 'text-border-subtle'
                                                    }`}
                                                />
                                            ))}
                                        </div>
                                    </div>

                                    <p className="text-sm text-text-secondary mb-2">
                                        {review.comment}
                                    </p>

                                    <p className="text-xs text-text-muted">
                                        {new Date(
                                            review.createdAt,
                                        ).toLocaleDateString()}
                                    </p>
                                </div>
                            </div>
                        </motion.div>
                    ))
                )}
            </div>
        </div>
    );
}
