export default function Rating({product}) {
    if (!product.reviewCount) return <p className="text-sm text-gray-500">No reviews yet</p>
    return <p className="text-sm text-gray-600">
        <span className="text-amber-600" aria-hidden="true">★ </span>
        <span className="font-medium">{product.averageRating.toFixed(1)}</span> / 5 · {product.reviewCount} {product.reviewCount===1?'review':'reviews'}
    </p>
}
