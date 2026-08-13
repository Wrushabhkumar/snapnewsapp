import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const HomePage = (props) => {
    const [topStories, setTopStories] = useState([]);
    const [categories, setCategories] = useState({});
    const [loading, setLoading] = useState(true);

    const categoryList = [
        { key: 'business', label: 'Business', icon: '📈' },
        { key: 'technology', label: 'Technology', icon: '💻' },
        { key: 'sports', label: 'Sports', icon: '⚽' },
        { key: 'entertainment', label: 'Entertainment', icon: '🎬' },
        { key: 'health', label: 'Health', icon: '🏥' },
        { key: 'science', label: 'Science', icon: '🔬' },
    ];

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

    useEffect(() => {
        const fetchAllData = async () => {
            props.setProgress(10);
            setLoading(true);

            try {
                // Fetch top/general stories for hero section
                const topUrl = `https://newsapi.org/v2/top-headlines?country=us&category=general&apiKey=${props.apiKey}&page=1&pageSize=6`;
                const topRes = await fetch(topUrl);
                const topData = await topRes.json();
                props.setProgress(30);

                if (topData.articles) {
                    setTopStories(topData.articles);
                }

                // Fetch each category
                const categoryData = {};
                let progressStep = 30;
                const progressIncrement = 60 / categoryList.length;

                for (const cat of categoryList) {
                    const catUrl = `https://newsapi.org/v2/top-headlines?country=us&category=${cat.key}&apiKey=${props.apiKey}&page=1&pageSize=4`;
                    const catRes = await fetch(catUrl);
                    const catData = await catRes.json();
                    if (catData.articles) {
                        categoryData[cat.key] = catData.articles;
                    }
                    progressStep += progressIncrement;
                    props.setProgress(Math.min(90, Math.round(progressStep)));
                }

                setCategories(categoryData);
            } catch (error) {
                console.error('Error fetching homepage data:', error);
            }

            setLoading(false);
            props.setProgress(100);
        };

        fetchAllData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (loading) {
        return (
            <div className="homepage" style={{ marginTop: '70px', padding: '2rem 3rem' }}>
                <div className="homepage-loading">
                    <div className="homepage-loading__spinner"></div>
                    <p>Loading headlines...</p>
                </div>
            </div>
        );
    }

    const heroArticle = topStories[0];
    const sideArticles = topStories.slice(1, 5);
    const tickerArticles = topStories.slice(0, 6);

    return (
        <div className="homepage">
            {/* ===== Breaking News Ticker ===== */}
            <div className="ticker">
                <div className="ticker__label">
                    <span className="ticker__dot"></span>
                    BREAKING
                </div>
                <div className="ticker__content">
                    <div className="ticker__track">
                        {tickerArticles.concat(tickerArticles).map((article, i) => (
                            <a key={i} href={article.url} target="_blank" rel="noreferrer" className="ticker__item">
                                {article.title}
                            </a>
                        ))}
                    </div>
                </div>
            </div>

            {/* ===== Hero Section ===== */}
            {heroArticle && (
                <section className="hero-section">
                    <div className="hero-main">
                        <a href={heroArticle.url} target="_blank" rel="noreferrer" className="hero-card">
                            <div className="hero-card__image-wrapper">
                                <img
                                    src={heroArticle.urlToImage || 'https://ichef.bbci.co.uk/news/1024/branded_news/15d1/live/177c76f0-86b9-11f0-84c3-3f41d5d4c3e3.jpg'}
                                    alt=""
                                    className="hero-card__image"
                                />
                                <div className="hero-card__overlay">
                                    <span className="hero-card__source">{heroArticle.source?.name}</span>
                                    <h1 className="hero-card__title">{heroArticle.title}</h1>
                                    <p className="hero-card__description">{heroArticle.description}</p>
                                    <div className="hero-card__meta">
                                        {heroArticle.author && <span>{heroArticle.author}</span>}
                                        <span>{formatTime(heroArticle.publishedAt)}</span>
                                    </div>
                                </div>
                            </div>
                        </a>
                    </div>
                    <div className="hero-sidebar">
                        {sideArticles.map((article, index) => (
                            <a key={index} href={article.url} target="_blank" rel="noreferrer" className="sidebar-item">
                                <div className="sidebar-item__image-wrapper">
                                    <img
                                        src={article.urlToImage || 'https://ichef.bbci.co.uk/news/1024/branded_news/15d1/live/177c76f0-86b9-11f0-84c3-3f41d5d4c3e3.jpg'}
                                        alt=""
                                        className="sidebar-item__image"
                                    />
                                </div>
                                <div className="sidebar-item__content">
                                    <span className="sidebar-item__source">{article.source?.name}</span>
                                    <h3 className="sidebar-item__title">{article.title}</h3>
                                    <span className="sidebar-item__time">{formatTime(article.publishedAt)}</span>
                                </div>
                            </a>
                        ))}
                    </div>
                </section>
            )}

            {/* ===== Category Sections ===== */}
            {categoryList.map((cat) => {
                const articles = categories[cat.key] || [];
                if (articles.length === 0) return null;

                return (
                    <section key={cat.key} className="category-section">
                        <div className="category-section__header">
                            <h2 className="category-section__title">
                                <span className="category-section__icon">{cat.icon}</span>
                                {cat.label}
                            </h2>
                            <Link to={`/${cat.key}`} className="category-section__see-all">
                                See all stories →
                            </Link>
                        </div>
                        <div className="category-grid">
                            {articles.map((article, index) => (
                                <a key={index} href={article.url} target="_blank" rel="noreferrer"
                                   className={`cat-card ${index === 0 ? 'cat-card--featured' : ''}`}>
                                    <div className="cat-card__image-wrapper">
                                        <img
                                            src={article.urlToImage || 'https://ichef.bbci.co.uk/news/1024/branded_news/15d1/live/177c76f0-86b9-11f0-84c3-3f41d5d4c3e3.jpg'}
                                            alt=""
                                            className="cat-card__image"
                                        />
                                        <span className="cat-card__source">{article.source?.name}</span>
                                    </div>
                                    <div className="cat-card__content">
                                        <h3 className="cat-card__title">{article.title}</h3>
                                        {(index === 0 && article.description) && (
                                            <p className="cat-card__description">{article.description}</p>
                                        )}
                                        <div className="cat-card__meta">
                                            {article.author && (
                                                <span className="cat-card__author">{article.author}</span>
                                            )}
                                            <span className="cat-card__time">{formatTime(article.publishedAt)}</span>
                                        </div>
                                    </div>
                                </a>
                            ))}
                        </div>
                    </section>
                );
            })}
        </div>
    );
};

export default HomePage;
