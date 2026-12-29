import React, { useState } from 'react';
import { MapPin, Heart, ChevronRight, Clock, Calendar, Trash2, ImageOff, Eye, EyeOff } from 'lucide-react';
import { Product, Order } from '../lib/types';
import { getCurrencySymbol } from '../lib/constants';

interface ProductGridProps {
  products: (Product | Order)[];
  wishlist: string[];
  onToggleWishlist: (id: string) => void;
  onRentClick: (product: Product | Order) => void;
  onResetFilters: () => void;
  viewMode: 'home' | 'wishlist' | 'orders' | 'listings';
  onDeleteListing?: (id: string) => void;
  onToggleAvailability?: (id: string) => void;
  onStartListing?: () => void;
}

const ProductCard: React.FC<{
  product: Product | Order;
  isWishlisted: boolean;
  onToggleWishlist: (id: string) => void;
  onRentClick: (product: Product | Order) => void;
  viewMode: 'home' | 'wishlist' | 'orders' | 'listings';
  onDeleteListing?: (id: string) => void;
  onToggleAvailability?: (id: string) => void;
}> = ({
  product,
  isWishlisted,
  onToggleWishlist,
  onRentClick,
  viewMode,
  onDeleteListing,
  onToggleAvailability,
}) => {
  const [imgError, setImgError] = useState(false);

  const isOrder = 'orderId' in product;
  const order = isOrder ? (product as Order) : null;
  const currency = getCurrencySymbol(product.country);
  const isAvailable = product.available !== false;

  return (
    <article
      onClick={() => onRentClick(product)}
      className="group bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex flex-col h-full cursor-pointer"
    >
      {/* Image Container */}
      <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
        {imgError ? (
          <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 p-4 text-center">
            <ImageOff size={28} className="mb-1.5 opacity-60" />
            <span className="text-xs font-medium line-clamp-2">{product.name}</span>
          </div>
        ) : (
          <img
            src={product.imageUrl}
            alt={product.name}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${
              !isAvailable && !isOrder ? 'opacity-60 grayscale-[35%]' : ''
            }`}
          />
        )}

        {/* Wishlist Heart */}
        {!isOrder && viewMode !== 'listings' && (
          <button
            type="button"
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(product.id);
            }}
            className="absolute top-3 right-3 p-2 rounded-xl bg-white/95 shadow-sm hover:scale-105 active:scale-95 transition-transform"
          >
            <Heart
              size={16}
              className={isWishlisted ? 'text-red-500 fill-red-500' : 'text-gray-500'}
            />
          </button>
        )}

        {/* Status label only when paused/unavailable */}
        {!isOrder && !isAvailable && (
          <div className="absolute bottom-2.5 left-2.5 bg-gray-900/80 text-white text-[11px] font-semibold px-2.5 py-1 rounded-lg">
            Paused
          </div>
        )}
      </div>

      {/* Info Section */}
      <div className="p-4 sm:p-5 flex flex-col flex-1">
        <p className="text-xs font-medium text-gray-500 mb-1 truncate">
          {product.category}
          {isOrder && order ? ` · ${order.status || 'Active'}` : ''}
        </p>

        <h3 className="font-bold text-sm sm:text-base text-gray-900 leading-snug line-clamp-2 mb-1.5">
          {product.name}
        </h3>

        <p className="flex items-center gap-1 text-xs text-gray-500 mb-3 truncate">
          <MapPin size={12} className="text-oprent-purple shrink-0" />
          <span className="truncate">{product.location}</span>
        </p>

        {isOrder && order && (
          <div className="flex items-center gap-3 text-xs text-gray-500 mb-3">
            <span className="flex items-center gap-1">
              <Clock size={12} className="text-oprent-purple" />
              {order.rentalDays}d
            </span>
            <span className="flex items-center gap-1">
              <Calendar size={12} className="text-oprent-purple" />
              {new Date(order.orderDate).toLocaleDateString()}
            </span>
          </div>
        )}

        <div className="mt-auto pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
          <div className="tabular-nums">
            <p className="text-[11px] text-gray-400 leading-none mb-0.5">
              {isOrder ? 'Total paid' : 'Per day'}
            </p>
            <p className="text-oprent-purple font-extrabold text-lg sm:text-xl leading-none">
              {currency}
              {isOrder && order ? order.totalPaid.toLocaleString() : product.price.toLocaleString()}
            </p>
          </div>

          {viewMode === 'listings' ? (
            <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={() => onToggleAvailability?.(product.id)}
                title={isAvailable ? 'Pause listing' : 'Make available'}
                className="p-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-oprent-purple/10 hover:text-oprent-purple transition-colors"
              >
                {isAvailable ? <Eye size={15} /> : <EyeOff size={15} />}
              </button>
              <button
                type="button"
                onClick={() => onDeleteListing?.(product.id)}
                title="Delete listing"
                className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ) : (
            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-oprent-purple/5 text-oprent-purple group-hover:bg-oprent-purple group-hover:text-oprent-yellow transition-colors text-xs font-bold whitespace-nowrap">
              {isOrder ? 'Receipt' : 'Rent'}
              <ChevronRight size={14} />
            </span>
          )}
        </div>
      </div>
    </article>
  );
};

const ProductGrid: React.FC<ProductGridProps> = ({
  products,
  wishlist,
  onToggleWishlist,
  onRentClick,
  onResetFilters,
  viewMode,
  onDeleteListing,
  onToggleAvailability,
  onStartListing,
}) => {
  if (products.length === 0) {
    const emptyContent = {
      wishlist: {
        title: 'Your wishlist is empty',
        desc: 'Tap the heart icon on any item to save it here for later.',
        btn: 'Browse listings',
        action: onResetFilters,
      },
      orders: {
        title: 'No orders yet',
        desc: 'When you rent an item, your booking confirmation and receipt will appear here.',
        btn: 'Explore items',
        action: onResetFilters,
      },
      listings: {
        title: 'No listings yet',
        desc: 'List your first item to earn extra income and get a ₹5 listing reward.',
        btn: 'List an item',
        action: onStartListing || onResetFilters,
      },
      home: {
        title: 'No matching items found',
        desc: 'Try clearing your search term, category, or region filters.',
        btn: 'Reset filters',
        action: onResetFilters,
      },
    }[viewMode];

    return (
      <div className="py-24 px-4 flex flex-col items-center text-center">
        <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center text-gray-300 mb-5">
          <MapPin size={30} />
        </div>
        <h3 className="text-xl font-extrabold text-gray-900 mb-2">{emptyContent.title}</h3>
        <p className="text-gray-500 text-sm max-w-sm mx-auto mb-6">{emptyContent.desc}</p>
        <button
          onClick={emptyContent.action}
          className="px-6 py-2.5 bg-oprent-purple text-oprent-yellow rounded-xl font-bold text-xs hover:brightness-110 active:scale-95 transition-all"
        >
          {emptyContent.btn}
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 px-4 md:px-8 max-w-7xl mx-auto mb-16">
      {products.map((product) => (
        <ProductCard
          key={'orderId' in product ? (product as Order).orderId : product.id}
          product={product}
          isWishlisted={wishlist.includes(product.id)}
          onToggleWishlist={onToggleWishlist}
          onRentClick={onRentClick}
          viewMode={viewMode}
          onDeleteListing={onDeleteListing}
          onToggleAvailability={onToggleAvailability}
        />
      ))}
    </div>
  );
};

export default ProductGrid;
