const slugify = (value) => {
    if (typeof value !== 'string') return undefined

    return value
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
}

export default slugify