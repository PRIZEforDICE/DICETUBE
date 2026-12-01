import React, { useState } from 'react';
import { Channel } from '../types/video';

interface ChannelAvatarProps {
  channel: Channel;
  size?: 'sm' | 'md' | 'lg';
}

export const ChannelAvatar: React.FC<ChannelAvatarProps> = ({ channel, size = 'md' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  const sizeClass =
    size === 'sm'
      ? 'w-6 h-6 text-[10px]'
      : size === 'lg'
        ? 'w-11 h-11 text-sm'
        : 'w-9 h-9 text-xs';

  return (
    <div
      className={`${sizeClass} relative rounded-full shrink-0 flex items-center justify-center font-semibold select-none overflow-hidden ring-1 ring-black/10 dark:ring-white/15`}
      style={{ backgroundColor: channel.avatarBg, color: channel.avatarAccent }}
      aria-hidden="true"
    >
      {channel.avatarUrl && !imgFailed ? (
        <img
          src={channel.avatarUrl}
          alt={channel.name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <>
          <svg
            viewBox="0 0 36 36"
            className="absolute inset-0 w-full h-full opacity-25 pointer-events-none"
          >
            <circle cx="28" cy="8" r="14" fill={channel.avatarAccent} />
            <circle cx="6" cy="30" r="10" fill={channel.avatarAccent} />
          </svg>
          <span className="relative z-10 tracking-tight">{channel.initials}</span>
        </>
      )}
    </div>
  );
};
