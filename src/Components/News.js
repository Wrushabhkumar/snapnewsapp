import React, { useState, useEffect } from 'react'
import NewsItem from './NewsItem'
import PropTypes from 'prop-types'
import Spinner from './Spinner1';
import InfiniteScroll from "react-infinite-scroll-component";


const News = (props) => {
    const [articles, setArticles] = useState([])
    const [loading, setLoading] = useState(true)
    const [page, setPage] = useState(1)
    const [totalResults, setTotalResults] = useState(0)

    const capitalizefirstletter = (string) => {
        return string.charAt(0).toUpperCase() + string.slice(1);
    }

    // Determine card size based on article importance/weight
    const getCardSize = (article, index) => {
        // First article is always the hero
        if (index === 0) return 'hero';

        // Score the article based on available content
        let score = 0;

        // Has a real image (not the fallback)
        if (article.urlToImage) score += 2;

        // Has a description
        if (article.description && article.description.length > 80) score += 2;
        else if (article.description) score += 1;

        // Has an author
        if (article.author) score += 1;

        // Title length - longer titles tend to be more detailed/important
        if (article.title && article.title.length > 80) score += 1;

        // Major sources get a boost
        const majorSources = ['cnn', 'bbc', 'reuters', 'associated press', 'bloomberg', 'the washington post', 'the new york times', 'espn', 'nbc'];
        if (article.source && article.source.name) {
            const sourceLower = article.source.name.toLowerCase();
            if (majorSources.some(s => sourceLower.includes(s))) score += 1;
        }

        // Create a varied pattern: every ~4th high-scoring article is large
        if (score >= 5 && (index % 4 === 1 || index % 7 === 3)) return 'large';

        // Low-scoring articles without images become small compact cards
        if (!article.urlToImage && score <= 2) return 'small';

        // Articles without description become small
        if (!article.description) return 'small';

        return 'medium';
    }

    const updateNews = async () => {
        props.setProgress(10);
        const url = `https://newsapi.org/v2/top-headlines?country=${props.country}&category=${props.category}&apiKey=${props.apiKey}&page=${page}&pageSize=${props.pageSize}`;
        setLoading(true);
        let data = await fetch(url); //fetching data from the url, fetch() returns a promise
        props.setProgress(30);
        let parsedData = await data.json(); //converting the data into json format, json() also returns a promise
        props.setProgress(70);
        setArticles(parsedData.articles)
        setTotalResults(parsedData.totalResults)
        setLoading(false)
        console.log(parsedData);
        props.setProgress(100);
    }

    useEffect(() => {
        updateNews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const fetchMoreData = async () => {
        const url = `https://newsapi.org/v2/top-headlines?country=${props.country}&category=${props.category}&apiKey=${props.apiKey}&page=${page+1}&pageSize=${props.pageSize}`;
        setPage(page + 1) //incrementing the page number by 1
        let data = await fetch(url); //fetching data from the url, fetch() returns a promise
        let parsedData = await data.json(); //converting the data into json format, json() also returns a promise
        console.log(parsedData);
        setArticles(articles.concat(parsedData.articles))  //concat() joins two or more arrays and returns a new array
        setTotalResults(parsedData.totalResults)
    };

    return (
        <>
            <div className='container-fluid' style={{ padding: '0 3rem', marginTop: '70px' }}>
                <h1 className="news-page-header">
                    {capitalizefirstletter(props.category)} Headlines
                </h1>
                {loading && <Spinner />}
                <InfiniteScroll
                    dataLength={articles.length}
                    next={fetchMoreData}
                    hasMore={articles.length !== totalResults}
                    loader={<Spinner />}
                    endMessage={
                        <p className="end-message">
                            You've reached the end of the headlines
                        </p>
                    }>
                    <div className="news-grid">
                        {articles.map((element, index) => {
                            const cardSize = getCardSize(element, index);
                            return <NewsItem
                                key={element.url}
                                title={element.title ? element.title : ""}
                                description={element.description ? element.description : ""}
                                imageUrl={element.urlToImage ? element.urlToImage : "https://ichef.bbci.co.uk/news/1024/branded_news/15d1/live/177c76f0-86b9-11f0-84c3-3f41d5d4c3e3.jpg"}
                                newsUrl={element.url}
                                time={element.publishedAt}
                                source={element.source.name}
                                author={element.author}
                                cardSize={cardSize}
                            />
                        })}
                    </div>
                </InfiniteScroll>
            </div>
        </>
    )
}

News.defaultProps = {
    country: 'us',
    pageSize: 8,
    category: 'general'
}

News.propTypes = {
    country: PropTypes.string,
    pageSize: PropTypes.number,
    category: PropTypes.string
}

export default News