import React from 'react';

interface IconProps extends React.SVGProps<SVGSVGElement> {
  className?: string;
}

export const UploadIcon: React.FC<IconProps> = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
  </svg>
);

export const DownloadIcon: React.FC<IconProps> = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
  </svg>
);

export const RefreshIcon: React.FC<IconProps> = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001a.75.75 0 0 1 .727.727v4.992a.75.75 0 0 1-1.455.163l-2.11-2.11a9 9 0 1 1-2.48-4.505.75.75 0 0 1 1.398.57 7.5 7.5 0 1 0 1.943 3.523l-2.11-2.11a.75.75 0 0 1 .163-1.455Z" />
  </svg>
);

export const WandIcon: React.FC<IconProps> = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.53 16.122a3 3 0 0 0-5.78 1.128 2.25 2.25 0 0 1-2.475 2.475c-.363.062-.69.206-.992.372a2.123 2.123 0 0 1-2.247-2.247c.166-.299.31-.629.372-.992a2.25 2.25 0 0 1 2.475-2.475a3 3 0 0 0 1.128-5.78 3 3 0 0 0 5.78-1.128c.166-.299.31-.629.372-.992a2.25 2.25 0 0 1 2.475-2.475a3 3 0 0 0 5.78-1.128 2.25 2.25 0 0 1 2.475-2.475c.363-.062.69-.206.992-.372a2.123 2.123 0 0 1 2.247 2.247c-.166.299-.31.629-.372.992a2.25 2.25 0 0 1-2.475 2.475a3 3 0 0 0-1.128 5.78 3 3 0 0 0-5.78 1.128c-.166.299-.31.629-.372.992a2.25 2.25 0 0 1-2.475 2.475a3 3 0 0 0-1.128 5.78Z" />
  </svg>
);

export const CheckIcon: React.FC<IconProps> = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
  </svg>
);

export const SpinnerIcon: React.FC<IconProps> = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className={`animate-spin ${props.className || ''}`}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v3m0 12v3m9-9h-3m-12 0H3m16.03-6.03L16.5 7.5m-9 9l-2.53 2.53M7.5 7.5L4.97 4.97m9 9l2.53 2.53" />
  </svg>
);
