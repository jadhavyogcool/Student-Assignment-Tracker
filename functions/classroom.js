const { google } = require('googleapis');
const dotenv = require('dotenv');

dotenv.config();

exports.handler = async (event, context) => {
    // Check for auth token in header
    // For simplicity in this demo, we'll assume the frontend passes the token or we use a session cookie
    // In a real app, you'd validate the token properly.
    // Here, we'll expect the token to be passed in the Authorization header: "Bearer <access_token>"

    // Note: Since we are storing the full token object on client side for this simple demo, 
    // we might need to refresh it if expired. This is a simplified version.

    // For this demo, let's assume we receive the access token directly.
    const authHeader = event.headers.authorization;
    if (!authHeader) {
        return {
            statusCode: 401,
            body: JSON.stringify({ error: 'Unauthorized' })
        };
    }

    const accessToken = authHeader.split(' ')[1]; // Bearer <token>

    const oauth2Client = new google.auth.OAuth2();
    oauth2Client.setCredentials({ access_token: accessToken });

    const classroom = google.classroom({ version: 'v1', auth: oauth2Client });

    try {
        const res = await classroom.courses.list({
            pageSize: 10,
        });

        const courses = res.data.courses || [];

        // In a full app, we would also fetch coursework for each course here
        // For now, let's return the courses

        return {
            statusCode: 200,
            body: JSON.stringify({ courses })
        };

    } catch (error) {
        console.error('The API returned an error: ' + error);
        return {
            statusCode: 500,
            body: JSON.stringify({ error: error.message })
        };
    }
};
