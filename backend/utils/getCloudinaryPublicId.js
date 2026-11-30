module.exports.getCloudinaryPublicId = (imageUrl) => {
    // Matches everything after "/upload/" (skipping optional version like "v1795857546/") up to the extension
    const match = imageUrl.match(/\/upload\/(?:v\d+\/)?(.+)\.[a-zA-Z0-9]+$/);
    return match ? match[1] : null;
};