/**
 * WanderWith Environment Configuration
 * Maps the Flutter .env structure to Next.js environment variables.
 */

export const env = {
  // Backend API (AWS Lambda via API Gateway)
  backendUrl: process.env.NEXT_PUBLIC_BACKEND_URL || 'https://je81eh0fc5.execute-api.us-east-1.amazonaws.com',

  // AWS Cognito
  cognito: {
    region: process.env.NEXT_PUBLIC_AWS_REGION || 'us-east-1',
    userPoolId: process.env.NEXT_PUBLIC_AWS_COGNITO_USER_POOL_ID || 'us-east-1_XfzI2Utnc',
    clientId: process.env.NEXT_PUBLIC_AWS_COGNITO_APP_CLIENT_ID || '60r1at7vbbkb27qi6m31vr3ifq',
    domain: process.env.NEXT_PUBLIC_AWS_COGNITO_DOMAIN || 'wanderwith-auth.auth.us-east-1.amazoncognito.com',
  },

  // Google
  googleWebClientId: process.env.NEXT_PUBLIC_GOOGLE_WEB_CLIENT_ID || '39642189753-nr57oq00ftc0il4a6tr5kjji3f0ld0oa.apps.googleusercontent.com',
  googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',

  // Media
  s3Bucket: process.env.NEXT_PUBLIC_AWS_S3_BUCKET || 'wanderwith-media-assets-812313738511',
  s3Region: process.env.NEXT_PUBLIC_AWS_S3_REGION || 'us-east-1',
  mediaHostname: process.env.NEXT_PUBLIC_MEDIA_HOSTNAME || '',

  /** Resolve an S3 key or existing URL to a full media URL */
  resolveMediaUrl(pathOrUrl: string | null | undefined): string {
    if (!pathOrUrl || typeof pathOrUrl !== 'string') return '';
    const trimmed = pathOrUrl.trim();
    if (!trimmed) return '';
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed;
    const cleanKey = trimmed.startsWith('/') ? trimmed.slice(1) : trimmed;
    if (this.mediaHostname) return `https://${this.mediaHostname}/${cleanKey}`;
    return `https://${this.s3Bucket}.s3.${this.s3Region}.amazonaws.com/${cleanKey}`;
  },
} as const;
