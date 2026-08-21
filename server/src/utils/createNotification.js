const Notification = require("../models/notificationModel");

async function createNotification(data, options = {}) {
    const notification = new Notification(data);
    await notification.save(options);
    return notification;
}

module.exports = createNotification;
