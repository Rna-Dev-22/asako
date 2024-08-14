export const formatMemberForm = (formData) => {
    return {
        name: formData.name,
        roles: formData.roles,
        contact: {
            phone: formData.phone,
            mail: formData.mail,
            facebook_username: formData.facebook_username,
            facebook_link: formData.facebook_link,
        }
    }
}