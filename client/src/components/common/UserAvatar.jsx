const UserAvatar = ({
  user,
  size = 'md',
  showOnline = true,
  className = '',
}) => {
  const sizes = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
    xl: 'w-16 h-16 text-xl',
    '2xl': 'w-20 h-20 text-2xl',
  }

  return (
    <div
      className={`relative flex-shrink-0 rounded-full ${className}`}
      style={
        showOnline && user?.isOnline
          ? {
              boxShadow: '0 0 0 2px #7C3AED, 0 0 12px rgba(124,58,237,0.7)',
            }
          : {}
      }
    >
      <div className={`${sizes[size]} rounded-full bg-purple-700 overflow-hidden`}>
        {user?.profilePicture ? (
          <img
            src={user.profilePicture}
            alt={user?.username || ''}
            className='w-full h-full object-cover'
          />
        ) : (
          <span className='w-full h-full flex items-center justify-center text-white font-bold'>
            {user?.username?.[0]?.toUpperCase() || '?'}
          </span>
        )}
      </div>
    </div>
  )
}

export default UserAvatar