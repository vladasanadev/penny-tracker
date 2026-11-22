import type {NextConfig} from 'next';
const config:NextConfig={poweredByHeader:false,async headers(){return [{source:'/room-assets/v1/:path*',headers:[{key:'Cache-Control',value:'public, max-age=31536000, immutable'}]}]}};
export default config;
