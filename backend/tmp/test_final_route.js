import axios from 'axios';

const test = async () => {
  try {
    // Calling the new AI distribute path
    const res = await axios.post('http://127.0.0.1:5000/api/groups/ai/distribute/69d16937c6a39030c2583512');
    console.log('Status:', res.status);
  } catch (err) {
    console.log('Error Status:', err.response?.status);
    console.log('Error Data:', err.response?.data);
  }
};

test();
