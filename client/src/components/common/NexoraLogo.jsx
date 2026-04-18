import { motion } from 'framer-motion'

const NexoraLogo = ({ size = 'md', animate = true }) => {
  const sizes = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-3xl',
    xl: 'text-4xl',
    '2xl': 'text-5xl',
  }

  return (
    <motion.h1
      className={`font-bold tracking-wider cursor-default select-none ${sizes[size]}`}
      style={{
        color: '#A78BFA',
        textShadow: '0 0 20px rgba(167,139,250,0.7), 0 0 40px rgba(167,139,250,0.4)',
      }}
      animate={animate ? {
        textShadow: [
          '0 0 20px rgba(167,139,250,0.7), 0 0 40px rgba(167,139,250,0.4)',
          '0 0 30px rgba(167,139,250,1), 0 0 60px rgba(167,139,250,0.6)',
          '0 0 20px rgba(167,139,250,0.7), 0 0 40px rgba(167,139,250,0.4)',
        ],
      } : {}}
      transition={animate ? {
        duration: 3,
        repeat: Infinity,
        ease: 'easeInOut',
      } : {}}
    >
      Nexora
    </motion.h1>
  )
}

export default NexoraLogo