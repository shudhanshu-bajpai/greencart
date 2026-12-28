export default function Rating({ product, compact = false }) {
    if (!product.reviewCount) {
        return <p className={compact ? "text-xs text-gray-400" : "text-sm text-gray-400"}>No reviews yet</p>
    }
    return (
        <div className={`inline-flex items-center gap-1 ${compact ? 'text-xs' : 'text-sm'} text-gray-600`}>
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-amber-50 text-amber-700 font-semibold">
                <span aria-hidden="true">★</span>
                <span>{product.averageRating.toFixed(1)}</span>
            </span>
            <span className="text-gray-400">
                ({product.reviewCount}{!compact && (product.reviewCount === 1 ? ' review' : ' reviews')})
            </span>
        </div>
    )
}
