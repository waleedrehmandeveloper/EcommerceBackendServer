const parseVariants = (variants) => {
    if (typeof variants === 'string') {
        try {
            variants = variants.trim() ? JSON.parse(variants) : []
        } catch {
            const error = new Error('variants must be valid JSON')
            error.statusCode = 400
            throw error
        }
    }

    if (variants !== undefined && !Array.isArray(variants)) {
        const error = new Error('variants must be an array')
        error.statusCode = 400
        throw error
    }

    return variants
}
export default parseVariants