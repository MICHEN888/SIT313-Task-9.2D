import { useState, useEffect } from "react";
import CodeMirror from '@uiw/react-codemirror';
import { markdown } from '@codemirror/lang-markdown';
import { material } from '@uiw/codemirror-theme-material';
import ReactMarkdown from "react-markdown";
import "./home.css";
import NewPostPage from "./NewPostPage";
import { getForumPosts, deleteForumPost, postForumReply, updateForumPostOrder } from "../api/forum";

const CodeEditor = ({ value, onChange, placeholder = "Enter your content here..." }) => {
    return (
        <div className="code-editor-container">
            <CodeMirror
                value={value || ""}
                height="200px"
                theme={material}
                extensions={[markdown()]}
                onChange={onChange}
                placeholder={placeholder}
            />
        </div>
    );
};

const MarkdownPreview = ({ content }) => {
    return (
        <div className="markdown-preview">
            <ReactMarkdown>{content}</ReactMarkdown>
        </div>
    );
};

const EditorWithPreview = ({ value, onChange, placeholder }) => {
    return (
        <div className="editor-with-preview">
            <div className="editor-section">
                <h4>Editor</h4>
                <CodeEditor value={value} onChange={onChange} placeholder={placeholder} />
            </div>
            <div className="preview-section">
                <h4>Preview</h4>
                <MarkdownPreview content={value || placeholder} />
            </div>
        </div>
    );
};

const FindQuestionPage = () => {
    const [questions, setQuestions] = useState([]);
    const [filteredQuestions, setFilteredQuestions] = useState([]);
    const [expandedQuestionId, setExpandedQuestionId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [replyContent, setReplyContent] = useState({});
    const [draggedItem, setDraggedItem] = useState(null);

    useEffect(() => {
        fetchQuestions();
    }, []);

    const fetchQuestions = async () => {
        try {
            setLoading(true);
            const response = await getForumPosts({ type: 'question' });
            if (response.code === 1000) {
                const sortedQuestions = response.data.posts.sort((a, b) => {
                    if (a.orderIndex !== undefined && b.orderIndex !== undefined) {
                        return a.orderIndex - b.orderIndex;
                    }
                    return new Date(b.date) - new Date(a.date);
                });
                setQuestions(sortedQuestions);
                setFilteredQuestions(sortedQuestions);
            }
        } catch (error) {
            console.error("Error fetching questions:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteQuestion = async (id) => {
        if (!window.confirm("Are you sure you want to delete this question?")) {
            return;
        }

        try {
            const response = await deleteForumPost(id);
            if (response.code === 1000) {
                await fetchQuestions();
                alert("Question deleted successfully");
            } else {
                alert("Deletion failed: " + response.message);
            }
        } catch (error) {
            console.error("Error deleting question:", error);
            alert("Deletion failed");
        }
    };

    const handleDragStart = (e, index) => {
        setDraggedItem(filteredQuestions[index]);
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setDragImage(e.target, 0, 0);
    };

    const handleDragOver = (e, index) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
    };

    const handleDrop = async (e, index) => {
        e.preventDefault();
        if (!draggedItem) return;

        const newQuestions = [...filteredQuestions];
        const draggedIndex = newQuestions.findIndex(item => item.id === draggedItem.id);
        newQuestions.splice(draggedIndex, 1);
        newQuestions.splice(index, 0, draggedItem);

        setFilteredQuestions(newQuestions);
        setDraggedItem(null);

        try {
            const orderedIds = newQuestions.map(q => q.id);
            await updateForumPostOrder(orderedIds);
        } catch (error) {
            console.error("Error updating order:", error);
            alert("Failed to save new order");
            fetchQuestions();
        }
    };

    const handleReplyChange = (questionId, content) => {
        setReplyContent(prev => ({
            ...prev,
            [questionId]: content
        }));
    };

    const handlePostReply = async (questionId) => {
        try {
            const user = JSON.parse(localStorage.getItem("user"));
            if (!user || !user.name) {
                alert("Please log in first");
                return;
            }

            const content = replyContent[questionId] || '';
            if (!content.trim()) {
                alert("The reply content cannot be empty");
                return;
            }

            const response = await postForumReply(questionId, user.name, content);
            if (response.code === 1000) {
                await fetchQuestions();
                handleReplyChange(questionId, '');
                alert("Reply successful");
            } else {
                alert("Failed reply " + response.message);
            }
        } catch (error) {
            console.error("Error posting reply:", error);
            alert("Reply failed");
        }
    };

    const toggleQuestionExpansion = (id) => {
        setExpandedQuestionId(prev => prev === id ? null : id);
    };

    if (loading) {
        return <div className="loading">Loading...</div>;
    }

    return (
        <div className="find-question-container">
            <div className="page-header">
                <h1>Search for problems</h1>
                <p>Browse community issues or search for specific topics</p>
                <p className="drag-hint">Drag questions to reorder them</p>
            </div>

            <div className="questions-list">
                <h3>Find {filteredQuestions.length} problem{filteredQuestions.length !== 1 ? 's' : ''}</h3>

                {filteredQuestions.length === 0 ? (
                    <div className="no-questions">
                        <p>There is no issue of matching the filtering conditions. Please adjust the search criteria.</p>
                    </div>
                ) : (
                    filteredQuestions.map((question, index) => (
                        <div
                            key={question.id}
                            className={`question-card ${expandedQuestionId === question.id ? 'expanded' : ''}`}
                            draggable
                            onDragStart={(e) => handleDragStart(e, index)}
                            onDragOver={(e) => handleDragOver(e, index)}
                            onDrop={(e) => handleDrop(e, index)}
                        >
                            <div className="question-header">
                                <h4 onClick={() => toggleQuestionExpansion(question.id)}>
                                    {question.title}
                                </h4>
                                <button
                                    className="delete-btn"
                                    onClick={() => handleDeleteQuestion(question.id)}
                                    aria-label="Delete the issue"
                                >
                                    delete
                                </button>
                            </div>

                            <div className="question-meta">
                                <span className="date">{question.date}</span>
                                <span className="author">Author: {question.author}</span>
                                <div className="tags">
                                    {question.tags.map((tag, index) => (
                                        <span key={index} className="tag">{tag}</span>
                                    ))}
                                </div>
                            </div>

                            <div className="question-description">
                                <ReactMarkdown>{question.description}</ReactMarkdown>
                            </div>

                            {expandedQuestionId === question.id && (
                                <div className="question-details">
                                    <div className="full-content">
                                        <h5>Complete question</h5>
                                        <ReactMarkdown>{question.content || question.description}</ReactMarkdown>
                                    </div>

                                    <div className="answers-section">
                                        <h5>{question.replies.length} answer{question.replies.length !== 1 ? 's' : ''}:</h5>
                                        {question.replies.length > 0 ? (
                                            question.replies.map((answer, idx) => (
                                                <div key={idx} className="answer">
                                                    <div className="answer-meta">
                                                        <span className="answer-author">{answer.author}</span>
                                                        <span className="answer-date">
                                                            {new Date(answer.date).toLocaleDateString()}
                                                        </span>
                                                    </div>
                                                    <ReactMarkdown>{answer.content}</ReactMarkdown>
                                                </div>
                                            ))
                                        ) : (
                                            <p>There is no response yet. Be the first responder!</p>
                                        )}
                                    </div>

                                    <div className="answer-form">
                                        <h5>Your answer</h5>
                                        <EditorWithPreview
                                            value={replyContent[question.id] || ''}
                                            onChange={(content) => handleReplyChange(question.id, content)}
                                            placeholder="Enter your answer here..."
                                        />
                                        <button
                                            className="submit-answer-btn"
                                            onClick={() => handlePostReply(question.id)}
                                        >
                                            Submit your answer
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div >
    );
};

function Home() {
    const [currentPage, setCurrentPage] = useState('home');
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (currentPage === 'home') {
            fetchArticles();
        }
    }, [currentPage]);

    const fetchArticles = async () => {
        try {
            setLoading(true);
            const response = await getForumPosts({ type: 'article' });
            if (response.code === 1000) {
                setArticles(response.data.posts);
            }
        } catch (error) {
            console.error("Error fetching articles:", error);
        } finally {
            setLoading(false);
        }
    };

    const renderContent = () => {
        switch (currentPage) {
            case 'find-questions':
                return <FindQuestionPage />;
            case 'new-post':
                return <NewPostPage />;
            default:
                return (
                    <>
                        <header className="hero-section">
                            <img
                                src={require("../imgags/index-DEAKIN.png")}
                                alt="Deakin Learning Platform"
                                className="hero-image"
                            />
                            <div className="hero-content">
                                <h1>Deakin Learning Platform</h1>
                                <p>Discover the best resources for Web development and programming</p>
                            </div>
                        </header>

                        <main className="content-section">
                            <div className="featured-section">
                                <div className="section-header">
                                    <h2>Selected Articles</h2>
                                </div>

                                <div className="cards-container">
                                    {loading ? (
                                        <div className="loading">Loading...</div>
                                    ) : articles.length > 0 ? (
                                        articles.map(article => (
                                            <FeaturedCard key={article.id} item={article} />
                                        ))
                                    ) : (
                                        <p>There are no articles for now.</p>
                                    )}
                                </div>
                            </div>
                        </main>
                    </>
                );
        }
    };

    return (
        <div className="home-container">
            <nav className="app-nav">
                <div className="nav-brand">
                    <img src={require("../imgags/index-DEAKIN.png")} alt="Deakin" />
                    <span>MI CHEN</span>
                </div>
                <div className="nav-links">
                    <button
                        className={currentPage === 'home' ? 'active' : ''}
                        onClick={() => setCurrentPage('home')}
                    >
                        Home
                    </button>
                    <button
                        className={currentPage === 'find-questions' ? 'active' : ''}
                        onClick={() => setCurrentPage('find-questions')}
                    >
                        Search for problems
                    </button>
                    <button
                        className={currentPage === 'new-post' ? 'active' : ''}
                        onClick={() => setCurrentPage('new-post')}
                    >
                        Create a new post
                    </button>
                </div>
            </nav>

            {renderContent()}
        </div>
    );
}

function FeaturedCard({ item }) {
    return (
        <div className="featured-card">
            <div className="card-image-container">
                {item.imageUrl ? (
                    <img
                        src={`http://localhost:3001${item.imageUrl}`}
                        alt={item.title}
                        className="card-image"
                    />
                ) : (
                    <img
                        src={require("../imgags/index-DEAKIN.png")}
                        alt={item.title}
                        className="card-image"
                    />
                )}
            </div>

            <div className="card-content">
                <h3 className="card-title">{item.title}</h3>
                <div className="card-description">
                    <ReactMarkdown>{item.description}</ReactMarkdown>
                </div>

                <div className="card-footer">
                    <div className="tags">
                        {item.tags.map((tag, index) => (
                            <span key={index} className="tag">{tag}</span>
                        ))}
                    </div>
                    <div className="author">Author: {item.author}</div>
                </div>
            </div>
        </div>
    );
}

export default Home;