import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Avatar, Chip } from '@mui/material';
import {
  ChevronLeft,
  ChevronRight,
  Star,
  CalendarToday,
} from '@mui/icons-material';
import { getUserById } from '../../data/mockData';
import { getListingImages } from '../../data/listingImages';
import dayjs from 'dayjs';
import './ListingCard.css';

export default function ListingCard({ listing, index = 0 }) {
  const navigate = useNavigate();
  const [currentImage, setCurrentImage] = useState(0);

  const listingId = listing._id || listing.id;
  const host = listing.host?.[0] || listing.host || getUserById(listing.hostId);
  const hostFirstName = host?.firstName || host?.firstname;


  const images =
      Array.isArray(listing.images) && listing.images.length > 0
          ? getListingImages(listing)
          : ['/simple_house.png'];

  const hostRating = Number(host?.hostRating || 0);

  const hostReviewCount =
      host?.hostReviewCount ||
      host?.hostRatingCount ||
      0;

  const handlePrev = useCallback(
    (e) => {
      e.stopPropagation();
      setCurrentImage((prev) => (prev === 0 ? images.length - 1 : prev - 1));
    },
    [images.length]
  );

  const handleNext = useCallback(
    (e) => {
      e.stopPropagation();
      setCurrentImage((prev) => (prev === images.length - 1 ? 0 : prev + 1));
    },
    [images.length]
  );

  const handleCardClick = useCallback(() => {
    navigate(`/listing/${listingId}`);
  }, [navigate, listingId]);

  const nextAvail = listing.availability?.[0];

  return (
    <article
      className="listing-card"
      onClick={handleCardClick}
      style={{ animationDelay: `${index * 60}ms` }}
      id={`listing-card-${listing.id}`}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && handleCardClick()}
      aria-label={`View listing: ${listing.title}`}
    >
      {/* Image Carousel */}
      <div className="listing-card__carousel">
        <img
            className="listing-card__carousel-image"
            src={images[currentImage]}
            alt={`${listing.title} — photo ${currentImage + 1}`}
            loading="lazy"
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src = '/simple_house.png';
            }}
        />

        {/* Carousel nav buttons */}
        {images.length > 1 && (
          <>
            <button
              className="listing-card__carousel-btn listing-card__carousel-btn--prev"
              onClick={handlePrev}
              aria-label="Previous image"
              id={`listing-card-prev-${listing.id}`}
            >
              <ChevronLeft sx={{ fontSize: 20 }} />
            </button>
            <button
              className="listing-card__carousel-btn listing-card__carousel-btn--next"
              onClick={handleNext}
              aria-label="Next image"
              id={`listing-card-next-${listing.id}`}
            >
              <ChevronRight sx={{ fontSize: 20 }} />
            </button>

            {/* Dots */}
            <div className="listing-card__carousel-dots">
              {images.map((_, i) => (
                <button
                  key={i}
                  className={`listing-card__carousel-dot ${
                    i === currentImage ? 'listing-card__carousel-dot--active' : ''
                  }`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentImage(i);
                  }}
                  aria-label={`Go to image ${i + 1}`}
                />
              ))}
            </div>
          </>
        )}


      </div>

      {/* Card Body */}
      <div className="listing-card__body">
        {/* Header: location + rating */}
        <div className="listing-card__header">
          <span className="listing-card__location">
            {listing.location.city}, {listing.location.province}
          </span>
          <span className="listing-card__rating">
            <Star className="listing-card__rating-icon" />

                      {hostRating.toFixed(1)}

                      <span
                          style={{
                            fontWeight: 400,
                            color: 'var(--color-text-secondary)',
                            fontSize: '0.8rem'
                          }}
                      >
              ({hostReviewCount})
            </span>
          </span>
        </div>

        {/* Title */}
        <p className="listing-card__title">{listing.title}</p>

        {/* Host info */}
        {host && (
          <div className="listing-card__host">
            <Avatar
              src={host.profilePicture}
              alt={host.firstName}
              sx={{ width: 22, height: 22, border: '1.5px solid #fff' }}
            />
            <span className="listing-card__host-name">Hosted by {hostFirstName}</span>
          </div>
        )}

        {/* Tags */}
        <div className="listing-card__tags">
          {listing.tags.slice(0, 2).map((tag) => (
            <Chip
              key={tag}
              label={tag}
              size="small"
              sx={{
                height: 22,
                fontSize: '0.68rem',
                fontWeight: 600,
                bgcolor: 'action.hover',
                color: 'text.secondary',
              }}
            />
          ))}
        </div>

        {/* Availability */}
        {nextAvail && (
          <div className="listing-card__availability">
            <CalendarToday className="listing-card__availability-icon" />
            {dayjs(nextAvail.start).add(1, "day").format('MMM D')} – {dayjs(nextAvail.end).add(1, "day").format('MMM D')}
          </div>
        )}
      </div>
    </article>
  );
}
