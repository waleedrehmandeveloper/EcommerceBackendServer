const removeProductImageFiles = async (paths) => {
    await Promise.all(paths.map(async (path) => {
        try {
            await fs.unlink(path)
        } catch (error) {
            console.error('Failed to remove product image file:', error)
        }
    }))
}
export default removeProductImageFiles