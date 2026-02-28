/**
 * KomikIndo API Wrapper
 * Menggunakan internal WordPress REST API (apk/v2) dari komikindo.ch
 * 
 * Base API: https://komikindo.ch/wp-json/apk/v2
 * CDN Images: komikindo.ch, imageainewgeneration.lol, himmga.lat, gaimgame.pics
 */

const BASE_URL = 'https://komikindo.ch/wp-json/apk/v2';
const CDN_URLS = {
    main: 'https://komikindo.ch',
    cdn1: 'https://imageainewgeneration.lol',
    cdn2: 'https://himmga.lat',
    cdn3: 'https://gaimgame.pics',
    download: 'https://dl.komikcdn.me',
};

class KomikIndoAPI {
    constructor(options = {}) {
        this.baseUrl = options.baseUrl || BASE_URL;
        this.timeout = options.timeout || 15000;
    }

    /**
     * Internal fetch helper
     */
    async _request(url) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.timeout);

        try {
            const response = await fetch(url, {
                headers: {
                    'User-Agent': 'KomikIndo-API/1.0',
                    'Accept': 'application/json',
                },
                signal: controller.signal,
            });
            clearTimeout(timeoutId);

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            clearTimeout(timeoutId);
            throw error;
        }
    }

    // ═══════════════════════════════════════════════════════
    // KOMIK ENDPOINTS
    // ═══════════════════════════════════════════════════════

    /**
     * Get latest comics
     * @param {number} page - Page number (default: 1)
     * @returns {Promise<Array>} List of latest comics
     */
    async getLatest(page = 1) {
        return this._request(`${this.baseUrl}/latest/${page}`);
    }

    /**
     * Get popular comics
     * @param {number} page - Page number (default: 1)
     * @returns {Promise<Array>} List of popular comics
     */
    async getPopular(page = 1) {
        return this._request(`${this.baseUrl}/terpopuler/${page}`);
    }

    /**
     * Search comics by title
     * @param {string} query - Search query
     * @returns {Promise<Array>} Search results
     */
    async search(query) {
        return this._request(`${this.baseUrl}/search?s=${encodeURIComponent(query)}`);
    }

    /**
     * Get manga detail + chapter list
     * @param {string} id - Manga post ID
     * @returns {Promise<Array>} Manga detail with chapters
     */
    async getMangaDetail(id) {
        return this._request(`${this.baseUrl}/manga/${id}`);
    }

    // ═══════════════════════════════════════════════════════
    // CHAPTER ENDPOINTS
    // ═══════════════════════════════════════════════════════

    /**
     * Get chapter images
     * @param {string} id - Chapter post ID
     * @returns {Promise<Object>} Chapter data with image URLs
     */
    async getChapter(id) {
        return this._request(`${this.baseUrl}/chapter/${id}`);
    }
}

module.exports = { KomikIndoAPI, BASE_URL, CDN_URLS };
