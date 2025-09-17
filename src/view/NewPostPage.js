import React, { useState, useRef, useEffect } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { markdown } from '@codemirror/lang-markdown';
import { material } from '@uiw/codemirror-theme-material';
import ReactMarkdown from 'react-markdown';
import './NewPostPage.css';
import axios from 'axios';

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

const TagInput = ({ tags, setTags }) => {
    const [inputValue, setInputValue] = useState('');

    const handleKeyDown = (e) => {
        if (['Enter', 'Tab', ','].includes(e.key)) {
            e.preventDefault();
            addTag(inputValue);
        }
    };

    const addTag = (tag) => {
        if (tag.trim() && tags.length < 3) {
            setTags([...tags, tag.trim()]);
            setInputValue('');
        }
    };

    const removeTag = (index) => {
        setTags(tags.filter((_, i) => i !== index));
    };

    return (
        <div className="tag-input-container">
            <div className="tags-display">
                {tags.map((tag, index) => (
                    <div key={index} className="tag-label">
                        {tag}
                        <button onClick={() => removeTag(index)} className="tag-remove">
                            <i className="fas fa-times"></i>
                        </button>
                    </div>
                ))}
                {tags.length < 3 && (
                    <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        onBlur={() => inputValue && addTag(inputValue)}
                        placeholder="Enter tags and press Enter"
                        className="tag-input"
                    />
                )}
            </div>
            <p className="tag-hint">Add up to 3 tags to describe your content, e.g., Java, React, Learning</p>
        </div>
    );
};

const QuestionForm = ({ formData, setFormData }) => {
    return (
        <div className="form-container">
            <div className="form-section">
                <h3>Question Details</h3>

                <div className="form-group">
                    <label>Title</label>
                    <input
                        placeholder="How to solve this issue? Why does this error occur?..."
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    />
                    <p className="hint-text">Start your question with how, what, why, etc.</p>
                </div>

                <div className="form-group">
                    <label>Detailed Description</label>
                    <EditorWithPreview
                        value={formData.description}
                        onChange={(content) => setFormData({ ...formData, description: content })}
                        placeholder="Describe the problem you encountered, the solutions you've tried, and your expected outcome..."
                    />
                </div>

                <div className="form-group">
                    <label>Tags</label>
                    <TagInput
                        tags={formData.tags}
                        setTags={(tags) => setFormData({ ...formData, tags })}
                    />
                </div>
            </div>
        </div>
    );
};

const ArticleForm = ({ formData, setFormData, image, setImage, imagePreview, setImagePreview }) => {
    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/jpg'];
            if (!allowedTypes.includes(file.type)) {
                alert('Please upload only JPG, PNG, or GIF images');
                return;
            }

            setImage(file);
            const previewUrl = URL.createObjectURL(file);
            setImagePreview(previewUrl);
            return () => URL.revokeObjectURL(previewUrl);
        }
    };

    const removeImage = () => {
        setImage(null);
        setImagePreview('');
        document.getElementById('article-image-input').value = '';
    };

    return (
        <div className="form-container">
            <div className="form-section">
                <h3>Article Content</h3>

                <div className="form-group">
                    <label>Title</label>
                    <input
                        placeholder="React Hooks Guide, JavaScript Best Practices..."
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    />
                </div>

                <div className="form-group">
                    <label>Article Image (Optional)</label>
                    <div className="image-upload-container">
                        <label htmlFor="article-image-input" className="image-upload-label">
                            <i className="fas fa-upload"></i>
                            <span>Choose Image</span>
                        </label>
                        <input
                            id="article-image-input"
                            type="file"
                            accept="image/jpeg, image/png, image/gif"
                            onChange={handleImageChange}
                            className="image-upload-input"
                        />

                        {imagePreview && (
                            <div className="image-preview-container">
                                <img
                                    src={imagePreview}
                                    alt="Article preview"
                                    className="image-preview"
                                />
                                <button
                                    type="button"
                                    className="remove-image-btn"
                                    onClick={removeImage}
                                >
                                    <i className="fas fa-times"></i> Remove Image
                                </button>
                            </div>
                        )}
                    </div>
                    <p className="hint-text">Upload an image to accompany your article (JPG, PNG, GIF up to 5MB)</p>
                </div>

                <div className="form-group">
                    <label>Abstract</label>
                    <textarea
                        placeholder="Provide a brief summary of your article..."
                        rows={3}
                        value={formData.abstract}
                        onChange={(e) => setFormData({ ...formData, abstract: e.target.value })}
                    ></textarea>
                    <p className="hint-text">Summarize your article in one paragraph</p>
                </div>

                <div className="form-group">
                    <label>Content</label>
                    <EditorWithPreview
                        value={formData.content}
                        onChange={(content) => setFormData({ ...formData, content })}
                        placeholder="Write the full content of your article here..."
                    />
                </div>

                <div className="form-group">
                    <label>Tags</label>
                    <TagInput
                        tags={formData.tags}
                        setTags={(tags) => setFormData({ ...formData, tags })}
                    />
                </div>
            </div>
        </div>
    );
};

const NewPostPage = () => {
    const [postType, setPostType] = useState('question');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState('');
    const [image, setImage] = useState(null);
    const [imagePreview, setImagePreview] = useState('');

    const [questionForm, setQuestionForm] = useState({
        title: '',
        description: '',
        tags: []
    });

    const [articleForm, setArticleForm] = useState({
        title: '',
        abstract: '',
        content: '',
        tags: []
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setMessage('');

        try {
            const user = JSON.parse(localStorage.getItem("user"));
            if (!user || !user.name) {
                setMessage('Please log in first');
                setIsSubmitting(false);
                return;
            }

            if (postType === 'question') {
                const questionData = {
                    type: 'question',
                    title: questionForm.title,
                    description: questionForm.description,
                    tags: questionForm.tags,
                    author: user.name
                };

                const response = await axios.post('http://localhost:3001/api/postForum', questionData, {
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': user.name
                    }
                });

                if (response.data.code === 200) {
                    setMessage('The question has been submitted successfully!');
                    setQuestionForm({ title: '', description: '', tags: [] });
                } else {
                    setMessage(response.data.message || 'Failed to submit the issue');
                }
            } else {
                if (!articleForm.title || !articleForm.abstract || !articleForm.content) {
                    setMessage('Please fill in the title, abstract and content');
                    setIsSubmitting(false);
                    return;
                }

                const formData = new FormData();
                formData.append('type', 'article');
                formData.append('title', articleForm.title);
                formData.append('description', articleForm.abstract);
                formData.append('content', articleForm.content);
                formData.append('author', user.name);
                formData.append('tags', articleForm.tags.join(','));

                if (image) {
                    formData.append('image', image);
                }

                const response = await axios.post('http://localhost:3001/api/postForum', formData, {
                    headers: {
                        'Authorization': user.name,
                        'Content-Type': 'multipart/form-data'
                    },
                    onUploadProgress: (progressEvent) => {
                        const percentCompleted = Math.round(
                            (progressEvent.loaded * 100) / progressEvent.total
                        );
                        console.log(`Upload progress: ${percentCompleted}%`);
                    }
                });

                if (response.data.code === 200) {
                    setMessage('The article has been submitted successfully!');
                    setArticleForm({ title: '', abstract: '', content: '', tags: [] });
                    setImage(null);
                    setImagePreview('');
                } else {
                    setMessage(response.data.message || 'The article submission failed.');
                }
            }
        } catch (error) {
            console.error('Submitted error:', error);
            setMessage(error.response?.data?.message || 'An error occurred during the submission process');
        } finally {
            setIsSubmitting(false);
        }
    };

    useEffect(() => {
        if (postType === 'question') {
            setImage(null);
            setImagePreview('');
        }
    }, [postType]);

    return (
        <div className="new-post-container">
            <div className="post-header">
                <h1>Create New Post</h1>
                <p>Share your knowledge or ask questions to help the community grow</p>
            </div>

            {message && (
                <div className={`status-message ${message.includes('successfully') ? 'success' : 'error'}`}>
                    {message}
                </div>
            )}

            <div className="type-selector">
                <h3>Select Post Type</h3>
                <div className="radio-group">
                    <label className={`radio-option ${postType === 'question' ? 'active' : ''}`}>
                        <input
                            type="radio"
                            name="postType"
                            value="question"
                            checked={postType === 'question'}
                            onChange={() => setPostType('question')}
                        />
                        <div className="option-content">
                            <i className="fas fa-question-circle"></i>
                            <span>Question</span>
                        </div>
                    </label>

                    <label className={`radio-option ${postType === 'article' ? 'active' : ''}`}>
                        <input
                            type="radio"
                            name="postType"
                            value="article"
                            checked={postType === 'article'}
                            onChange={() => setPostType('article')}
                        />
                        <div className="option-content">
                            <i className="fas fa-file-alt"></i>
                            <span>Article</span>
                        </div>
                    </label>
                </div>
            </div>

            <form onSubmit={handleSubmit}>
                {postType === 'question' ? (
                    <QuestionForm
                        formData={questionForm}
                        setFormData={setQuestionForm}
                    />
                ) : (
                    <ArticleForm
                        formData={articleForm}
                        setFormData={setArticleForm}
                        image={image}
                        setImage={setImage}
                        imagePreview={imagePreview}
                        setImagePreview={setImagePreview}
                    />
                )}

                <div className="submit-section">
                    <button
                        type="submit"
                        className="submit-button"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? (
                            <>
                                <i className="fas fa-spinner fa-spin"></i> Posting...
                            </>
                        ) : (
                            <>
                                <i className="fas fa-paper-plane"></i> Publish
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default NewPostPage;