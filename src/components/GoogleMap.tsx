import { useEffect, useRef } from 'react'
import { Loader } from '@googlemaps/js-api-loader'

interface StoreLocation {
  id: string
  name: string
  address: string
  city: string
  state: string
  zipCode: string
  latitude: number
  longitude: number
  authorizationStatus?: 'Authorized' | 'Unauthorized' | 'Discontinued'
  stockStatus: 'In Stock' | 'Out of Stock' | 'Low Stock'
  stockLevel: number
  performance: 'High' | 'Medium' | 'Low'
  maxQuantity?: number
  coverage?: number
  winery?: string
  DO?: string
}

interface GoogleMapProps {
  stores: StoreLocation[]
  height?: string
  mode?: 'inventory' | 'partner'
}

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY

export default function GoogleMap({ stores, height = '24rem', mode = 'partner' }: GoogleMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<google.maps.Map | null>(null)
  const markersRef = useRef<google.maps.Marker[]>([])
  const infoWindowRef = useRef<google.maps.InfoWindow | null>(null)

  useEffect(() => {
    if (!mapRef.current || stores.length === 0) return

    if (!GOOGLE_MAPS_API_KEY) {
      console.error('Google Maps API key is not configured. Please set VITE_GOOGLE_MAPS_API_KEY in your environment variables.')
      return
    }

    const loader = new Loader({
      apiKey: GOOGLE_MAPS_API_KEY,
      version: 'weekly',
      libraries: ['places']
    })

    loader.load().then(() => {
      if (!mapRef.current) return

      // Calculate bounds to fit all stores
      const bounds = new google.maps.LatLngBounds()
      stores.forEach(store => {
        bounds.extend(new google.maps.LatLng(store.latitude, store.longitude))
      })

      // Create map
      const map = new google.maps.Map(mapRef.current, {
        center: bounds.getCenter(),
        zoom: 10,
        mapTypeId: google.maps.MapTypeId.ROADMAP,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
        zoomControl: true,
        styles: [
          {
            featureType: 'poi',
            elementType: 'labels',
            stylers: [{ visibility: 'off' }]
          }
        ]
      })

      // Fit map to bounds with padding
      map.fitBounds(bounds, 50)
      mapInstanceRef.current = map

      // Create a single InfoWindow instance
      const infoWindow = new google.maps.InfoWindow()
      infoWindowRef.current = infoWindow

      // Create markers for each store
      const markers: google.maps.Marker[] = []
      
      stores.forEach(store => {
        // Color code markers based on performance for inventory mode
        let markerColor = '#6B7280' // Default gray
        if (mode === 'inventory') {
          // Calculate performance percentage for inventory items
          const performancePercent = store.maxQuantity && store.maxQuantity > 0 
            ? Math.min((store.stockLevel / store.maxQuantity) * 100, 100)
            : 0
          
          if (performancePercent >= 80) {
            markerColor = '#10B981' // Green for high performance
          } else if (performancePercent >= 50) {
            markerColor = '#F59E0B' // Yellow for medium performance
          } else {
            markerColor = '#EF4444' // Red for low performance
          }
        } else {
          if (store.authorizationStatus === 'Authorized' && store.stockStatus === 'In Stock') {
            markerColor = '#10B981' // Green
          } else if (store.authorizationStatus === 'Unauthorized') {
            markerColor = '#EF4444' // Red
          } else if (store.authorizationStatus === 'Discontinued') {
            markerColor = '#6B7280' // Gray
          } else {
            markerColor = '#F59E0B' // Yellow for pending/other
          }
        }

        // Create custom marker with size based on performance
        const markerSize = mode === 'inventory' ? 14 : 12
        const marker = new google.maps.Marker({
          position: new google.maps.LatLng(store.latitude, store.longitude),
          map: map,
          title: store.name,
          icon: {
            path: google.maps.SymbolPath.CIRCLE,
            scale: markerSize,
            fillColor: markerColor,
            fillOpacity: 1,
            strokeColor: '#FFFFFF',
            strokeWeight: 2
          }
        })

        // Create enhanced info window content for inventory mode
        let infoWindowContent = ''
        if (mode === 'inventory') {
          const performancePercent = store.maxQuantity && store.maxQuantity > 0 
            ? Math.min((store.stockLevel / store.maxQuantity) * 100, 100)
            : 0
          
          infoWindowContent = `
            <div class="p-4 max-w-sm">
              <h3 class="font-semibold text-gray-900 text-sm mb-2">${store.name}</h3>
              <div class="space-y-2 text-xs">
                <div class="flex items-center justify-between">
                  <span class="text-gray-500">Winery:</span>
                  <span class="font-medium text-gray-900">${store.winery || 'N/A'}</span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-gray-500">DO:</span>
                  <span class="font-medium text-gray-900">${store.DO || 'N/A'}</span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-gray-500">Current Stock:</span>
                  <span class="font-medium text-gray-900">${store.stockLevel} cases</span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-gray-500">Goal:</span>
                  <span class="font-medium text-gray-900">${store.maxQuantity || 0} cases</span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-gray-500">Coverage:</span>
                  <span class="font-medium text-gray-900">${store.coverage || 0}%</span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-gray-500">Performance:</span>
                  <span class="font-medium ${
                    performancePercent >= 80 ? 'text-green-600' :
                    performancePercent >= 50 ? 'text-yellow-600' :
                    'text-red-600'
                  }">${Math.round(performancePercent)}%</span>
                </div>
                <div class="mt-2 pt-2 border-t border-gray-200">
                  <div class="flex items-center space-x-2">
                    <div class="flex-1 bg-gray-200 rounded-full h-2">
                      <div class="h-2 rounded-full ${
                        performancePercent >= 80 ? 'bg-green-500' :
                        performancePercent >= 50 ? 'bg-yellow-500' :
                        'bg-red-500'
                      }" style="width: ${performancePercent}%"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          `
        } else {
          // Original partner mode content
          infoWindowContent = `
            <div class="p-3 max-w-xs">
              <h3 class="font-semibold text-gray-900 text-sm mb-1">${store.name}</h3>
              <div class="space-y-1">
                ${store.authorizationStatus ? `
                <div class="flex items-center justify-between">
                  <span class="text-xs text-gray-500">Status:</span>
                  <span class="text-xs font-medium ${
                    store.authorizationStatus === 'Authorized' ? 'text-green-600' :
                    store.authorizationStatus === 'Unauthorized' ? 'text-red-600' :
                    'text-gray-600'
                  }">${store.authorizationStatus}</span>
                </div>
                ` : ''}
                <div class="flex items-center justify-between">
                  <span class="text-xs text-gray-500">Quantity:</span>
                  <span class="text-xs font-medium text-gray-900">${store.stockLevel} cases</span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-xs text-gray-500">Performance:</span>
                  <span class="text-xs font-medium ${
                    store.performance === 'High' ? 'text-green-600' :
                    store.performance === 'Medium' ? 'text-yellow-600' :
                    'text-red-600'
                  }">${store.performance}</span>
                </div>
              </div>
            </div>
          `
        }

        // Add click listener to marker
        marker.addListener('click', () => {
          // Close any existing InfoWindow before opening a new one
          infoWindow.close()
          // Set content and open the InfoWindow
          infoWindow.setContent(infoWindowContent)
          infoWindow.open(map, marker)
        })

        markers.push(marker)
      })

      markersRef.current = markers
    }).catch(error => {
      console.error('Error loading Google Maps:', error)
    })

    // Cleanup function
    return () => {
      markersRef.current.forEach(marker => marker.setMap(null))
      markersRef.current = []
      mapInstanceRef.current = null
      infoWindowRef.current = null
    }
  }, [stores, mode])

  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-4 py-5 sm:p-6">
        <div 
          ref={mapRef} 
          className="bg-gray-100 rounded-lg relative overflow-hidden"
          style={{ height }}
        >
          {/* Fallback content if Google Maps fails to load */}
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
            <div className="text-center">
              <div className="text-gray-400 text-sm">
                {!GOOGLE_MAPS_API_KEY 
                  ? 'Please set VITE_GOOGLE_MAPS_API_KEY in your environment variables'
                  : 'Loading map...'
                }
              </div>
            </div>
          </div>
        </div>
        
        {/* Map Legend */}
        <div className="mt-4 bg-white rounded-lg shadow-lg px-4 py-3">
          <h3 className="text-sm font-medium text-gray-900 mb-2">Legend</h3>
          {mode === 'inventory' ? (
            <div className="grid grid-cols-1 gap-2 text-xs">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-gray-600">High Performance (≥80%)</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                <span className="text-gray-600">Medium Performance (50-79%)</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span className="text-gray-600">Low Performance (&lt;50%)</span>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-gray-600">Authorized & In Stock</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                <span className="text-gray-600">Pending</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span className="text-gray-600">Unauthorized</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-gray-500 rounded-full"></div>
                <span className="text-gray-600">Discontinued</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
} 