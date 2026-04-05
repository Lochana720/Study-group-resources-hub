import axios from 'axios';

const test = async () => {
  try {
    // We don't have a token here, but we just want to see if it's 404 (Route Not Found)
    // or 401 (Unauthorized). 401 means the route EXISTS.
    const res = await axios.post('http://127.0.0.1:5000/api/groups/69d16937c6a39030c2583512/ai-distribute');
    console.log('Status:', res.status);
  } catch (err) {
    console.log('Error Status:', err.response?.status);
    console.log('Error Data:', err.response?.data);
  }
};

test();
