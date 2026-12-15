import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
    return [
        {
            url: 'https://olriczeng.com',
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 1,
        },
        {
            url: 'https://olriczeng.com/interests',
            changeFrequency: 'monthly',
            priority: 0.6,
        },
        {
            url: 'https://olriczeng.com/projects/minddo',
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.8,
        },
    ];
}
