import axios from 'axios';

const BASE_URL = 'http://localhost:3001/api';

const createConfig = () => {
    const user = JSON.parse(localStorage.getItem("user")) || {};
    return {
        headers: {
            'Authorization': user.name || '',
            'Content-Type': 'application/json'
        }
    };
};

export const getForumPosts = async (params) => {
    const config = {
        ...createConfig(),
        params
    };
    const response = await axios.get(`${BASE_URL}/posts`, config);
    return response.data;
};

export const getForumTags = async () => {
    const response = await axios.get(`${BASE_URL}/getTags`, createConfig());
    return response.data;
};

export const deleteForumPost = async (postId) => {
    const response = await axios.post(
        `${BASE_URL}/deletePost`,
        { id: postId },
        createConfig()
    );
    return response.data;
};

export const postForumReply = async (postId, author, content) => {
    const response = await axios.post(
        `${BASE_URL}/postReply`,
        { postId, author, content },
        createConfig()
    );
    return response.data;
};

export const createForumPost = async (postData, imageFile) => {
    const user = JSON.parse(localStorage.getItem('user')) || {};
    const formData = new FormData();

    formData.append('type', postData.type);
    formData.append('title', postData.title);
    formData.append('description', postData.description || '');
    formData.append('content', postData.content || '');
    formData.append('tags', postData.tags?.join(',') || '');

    if (imageFile) {
        formData.append('image', imageFile);
    }

    const response = await axios.post(
        `${BASE_URL}/postForum`,
        formData,
        {
            headers: {
                'Authorization': user.name || ''
            }
        }
    );
    return response.data;
};

export const updateForumPostOrder = async (orderedIds) => {
    const response = await axios.post(
        `${BASE_URL}/updatePostOrder`,
        { orderedIds },
        createConfig(),
    )

    return response.data;
};