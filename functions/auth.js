const { google } = require('googleapis');
const dotenv = require('dotenv');

dotenv.config();

const oauth2Client = new google.auth.OAuth2(
    process.env.CLIENT_ID,
    process.env.CLIENT_SECRET,
    process.env.REDIRECT_URI
);

exports.handler = async (event, context) => {
    const code = event.queryStringParameters.code;

    if (code) {
        try {
            const { tokens } = await oauth2Client.getToken(code);
            // Redirect back to frontend with token
            // In production, we should set a secure cookie or return it securely
            return {
                statusCode: 302,
                headers: {
                    Location: `/?token=${JSON.stringify(tokens)}`,
                },
            };
        } catch (error) {
            console.error('Error retrieving access token', error);
            return {
                statusCode: 500,
                body: JSON.stringify({ error: 'Failed to retrieve access token' }),
            };
        }
    } else {
        // Generate auth url
        const scopes = [
            'https://www.googleapis.com/auth/classroom.courses.readonly',
            'https://www.googleapis.com/auth/classroom.coursework.me.readonly',
            'https://www.googleapis.com/auth/classroom.student-submissions.me.readonly'
        ];

        const url = oauth2Client.generateAuthUrl({
            access_type: 'offline',
            scope: scopes,
        });

        return {
            statusCode: 302,
            headers: {
                Location: url,
            },
        };
    }
};
