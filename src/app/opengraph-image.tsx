import { socialImage, PORTFOLIO_IMAGE_SIZE } from '@/components/SocialImage';

export const alt = 'Olric Zeng — Computer Science at Cornell University';
export const size = PORTFOLIO_IMAGE_SIZE;
export const contentType = 'image/png';

export function generateImageMetadata() {
    return [{ id: 'paper-trails-clean', alt, size, contentType }];
}

export default function Image() {
    return socialImage('portfolio');
}
