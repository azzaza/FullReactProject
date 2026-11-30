module.exports = {
    hideDataUser: ({ name, email, page_name, status, avatar }) => ({ name, email, page_name, status, avatar }),
    editableUserFields: (fields = {}) => {
        const allowed = ['name', 'email', 'page_name', 'status', 'avatar']
        const source = fields && typeof fields === 'object' && !Array.isArray(fields) ? fields : {}
        return Object.fromEntries(allowed
            .filter(field => Object.prototype.hasOwnProperty.call(source, field))
            .map(field => [field, source[field]]))
    },
    publicDataUser: ({ _id, name, page_name, status, avatar, isAdmin }) => ({
        _id,
        name,
        page_name,
        status,
        avatar,
        isAdmin
    })
}
