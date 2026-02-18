const { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');

const s3Client = new S3Client({
    region: process.env.AWS_REGION || 'us-east-1',
});

const BUCKET_NAME = process.env.S3_DOCUMENTS_BUCKET || 'jh-bridge-documents';

/**
 * Upload a document to S3
 * @param {string} key - S3 key (e.g., "invoices/2026/INV-001.pdf")
 * @param {Buffer} buffer - Document buffer
 * @param {string} contentType - Content type (default: 'application/pdf')
 * @returns {Promise<string>} - S3 key
 */
async function uploadDocument(key, buffer, contentType = 'application/pdf') {
    const command = new PutObjectCommand({
        Bucket: BUCKET_NAME,
        Key: key,
        Body: buffer,
        ContentType: contentType,
    });

    await s3Client.send(command);
    console.log(`✅ Document uploaded to S3: ${key}`);
    return key;
}

/**
 * Get a document buffer from S3
 * @param {string} key - S3 key
 * @returns {Promise<Buffer>} - Document buffer
 */
async function getDocument(key) {
    const command = new GetObjectCommand({
        Bucket: BUCKET_NAME,
        Key: key,
    });

    const response = await s3Client.send(command);

    // Convert stream to buffer
    const chunks = [];
    for await (const chunk of response.Body) {
        chunks.push(chunk);
    }

    return Buffer.concat(chunks);
}

/**
 * Get a presigned URL for a document
 * @param {string} key - S3 key
 * @param {number} expiresIn - Expiration in seconds (default: 3600 = 1 hour)
 * @returns {Promise<string>} - Presigned URL
 */
async function getDocumentUrl(key, expiresIn = 3600) {
    const command = new GetObjectCommand({
        Bucket: BUCKET_NAME,
        Key: key,
    });

    const url = await getSignedUrl(s3Client, command, { expiresIn });
    return url;
}

/**
 * Delete a document from S3
 * @param {string} key - S3 key
 * @returns {Promise<void>}
 */
async function deleteDocument(key) {
    const command = new DeleteObjectCommand({
        Bucket: BUCKET_NAME,
        Key: key,
    });

    await s3Client.send(command);
    console.log(`✅ Document deleted from S3: ${key}`);
}

/**
 * Generate S3 key for a document
 * @param {string} type - Document type (invoice, paystub, statement)
 * @param {string} docId - Document ID
 * @returns {string} - S3 key
 */
function generateDocumentKey(type, docId) {
    const year = new Date().getFullYear();
    return `${type}s/${year}/${docId}.pdf`;
}

module.exports = {
    uploadDocument,
    getDocument,
    getDocumentUrl,
    deleteDocument,
    generateDocumentKey,
};
