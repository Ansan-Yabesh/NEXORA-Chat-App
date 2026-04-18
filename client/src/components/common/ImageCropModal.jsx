import { useState, useCallback } from 'react'
import Cropper from 'react-easy-crop'
import { motion } from 'framer-motion'
import { X, ZoomIn, ZoomOut, Check } from 'lucide-react'
import { getCroppedImg } from '../../utils/cropImage.js'

const ImageCropModal = ({
  imageSrc,
  onCropComplete,
  onClose,
  aspect = 1,
  title = 'Crop Image',
}) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null)
  const [loading, setLoading] = useState(false)

  const onCropChange = useCallback((crop) => setCrop(crop), [])
  const onZoomChange = useCallback((zoom) => setZoom(zoom), [])

  const onCropCompleteHandler = useCallback((_, croppedPixels) => {
    setCroppedAreaPixels(croppedPixels)
  }, [])

  const handleConfirm = async () => {
    if (!croppedAreaPixels) return
    setLoading(true)
    try {
      const result = await getCroppedImg(imageSrc, croppedAreaPixels)
      onCropComplete(result)
      onClose()
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='fixed inset-0 bg-black/80 z-[60] flex items-end sm:items-center justify-center px-4 pb-4 sm:pb-0'>
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        className='w-full max-w-md bg-[#1E1B2E] rounded-2xl border border-purple-900/50 overflow-hidden shadow-2xl'
      >
        {/* Header */}
        <div className='flex items-center justify-between px-5 py-4 border-b border-purple-900/40'>
          <h2 className='text-white font-bold text-base'>{title}</h2>
          <button
            onClick={onClose}
            className='p-1.5 text-gray-400 hover:text-white hover:bg-purple-600/20 rounded-lg transition'
          >
            <X className='w-5 h-5' />
          </button>
        </div>

        {/* Crop Area */}
        <div className='relative w-full bg-black' style={{ height: '300px' }}>
          <Cropper
            image={imageSrc}
            crop={crop}
            zoom={zoom}
            aspect={aspect}
            onCropChange={onCropChange}
            onZoomChange={onZoomChange}
            onCropComplete={onCropCompleteHandler}
            style={{
              containerStyle: { background: '#000' },
            }}
          />
        </div>

        {/* Zoom Slider */}
        <div className='px-5 py-4 border-t border-purple-900/40'>
          <div className='flex items-center gap-3 mb-4'>
            <ZoomOut className='w-4 h-4 text-gray-400 flex-shrink-0' />
            <input
              type='range'
              min={1}
              max={3}
              step={0.01}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className='flex-1 accent-purple-500 h-1'
            />
            <ZoomIn className='w-4 h-4 text-gray-400 flex-shrink-0' />
          </div>

          <div className='flex gap-3'>
            <button
              onClick={onClose}
              className='flex-1 bg-[#2D2B3D] hover:bg-[#353346] text-gray-300 font-semibold py-3 rounded-xl transition text-sm'
            >
              Cancel
            </button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleConfirm}
              disabled={loading}
              className='flex-1 bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 rounded-xl transition disabled:opacity-50 flex items-center justify-center gap-2 text-sm'
            >
              {loading ? (
                <div className='w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin' />
              ) : (
                <>
                  <Check className='w-4 h-4' />
                  Apply Crop
                </>
              )}
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default ImageCropModal