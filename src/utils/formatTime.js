export const formatTime = (time) => {
    const date = time instanceof Date ? time : new Date(time);
    return date.toLocaleString("en-US", {
        timeZone: "Africa/Lagos",
        dateStyle: "medium",
        timeStyle: "short",
    });
};
