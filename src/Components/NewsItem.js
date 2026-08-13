import React from 'react'

const NewsItem = (props) => {
    let { title, description, imageUrl, newsUrl, time, source, author, cardSize } = props;

    const formatTime = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    return (
        <div className={`news-card-wrapper card-${cardSize || 'medium'}`}>
            <a href={newsUrl} target="_blank" rel="noreferrer" className="news-card">
                <div className="news-card__image-container">
                    <img src={imageUrl} className="news-card__image" alt="" />
                    {source && <span className="news-card__source">{source}</span>}
                </div>
                <div className="news-card__content">
                    {/* Inline source for small cards (where image is hidden) */}
                    {source && <span className="news-card__source-inline">{source}</span>}

                    {/* Source badge for hero card (moved into content area) */}
                    {cardSize === 'hero' && source && (
                        <span className="news-card__source" style={{ position: 'relative', bottom: 'auto', left: 'auto', display: 'inline-block', marginBottom: '14px', width: 'fit-content' }}>{source}</span>
                    )}

                    <h3 className="news-card__title">{title}</h3>
                    {description && (
                        <p className="news-card__description">{description}</p>
                    )}
                    <div className="news-card__meta">
                        {author && (
                            <>
                                <span className="news-card__author">{author}</span>
                                <span className="news-card__meta-dot"></span>
                            </>
                        )}
                        <span className="news-card__time">{formatTime(time)}</span>
                    </div>
                </div>
            </a>
        </div>
    )
}

export default NewsItem
