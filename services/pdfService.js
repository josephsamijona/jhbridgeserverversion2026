const chromium = require('@sparticuz/chromium');
const puppeteer = require('puppeteer-core');

const pdfService = {
    /**
     * Generate a PDF from HTML content
     * @param {string} htmlContent - The HTML to render
     * @returns {Promise<Buffer>} - The generated PDF buffer
     */
    generatePDF: async (htmlContent) => {
        let browser = null;
        try {
            browser = await puppeteer.launch({
                args: chromium.args,
                defaultViewport: chromium.defaultViewport,
                executablePath: await chromium.executablePath(),
                headless: chromium.headless,
                ignoreHTTPSErrors: true,
            });

            const page = await browser.newPage();

            // Set content and wait for network to be idle
            await page.setContent(htmlContent, { waitUntil: 'networkidle0' });

            // Generate PDF
            const pdf = await page.pdf({
                format: 'A4',
                printBackground: true,
                margin: {
                    top: '15mm',
                    right: '15mm',
                    bottom: '15mm',
                    left: '15mm',
                },
            });

            return pdf;
        } catch (error) {
            console.error('PDF Service Error:', error);
            throw error;
        } finally {
            if (browser !== null) {
                await browser.close();
            }
        }
    },
};

module.exports = pdfService;
