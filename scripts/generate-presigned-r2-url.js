import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const filename = 'repo-backup.zip';
const bucket_name = 'mobility-client-repo';
// const ACCOUNT_ID = 'f8d269011e595a6accc50a86f0b7d021';
const ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID;
const ACCESS_KEY_ID = process.env.CLOUDFLARE_ACCESS_KEY_ID;
// const ACCESS_KEY_ID = '8a64f8a2b5c0968eb15c42203ad0edab';
const SECRET_ACCESS_KEY = process.env.CLOUDFLARE_SECRET_ACCESS_KEY;
// const SECRET_ACCESS_KEY = '54d3281a0e568c7678b85d465dc8591936e4bd99701722fe8dd6390192f02434';

const S3 = new S3Client({
	region: 'auto',
	endpoint: `https://${ACCOUNT_ID}.r2.cloudflarestorage.com`,
	credentials: {
		accessKeyId: ACCESS_KEY_ID,
		secretAccessKey: SECRET_ACCESS_KEY,
	},
});

console.log(await getSignedUrl(S3, new PutObjectCommand({ Bucket: bucket_name, Key: filename }), { expiresIn: 60 * 60 * 24 }));
