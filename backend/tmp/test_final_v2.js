import axios from 'axios';

const test = async () => {
  try {
    // Calling the new AI distribute path: /api/groups/ai/distribute/:id
    const res = await axios.post('http://127.0.0.1:5000/api/groups/ai/distribute/69d16937c6a39030c2583512');
    console.log('Status Result:', res.status);
  } catch (err) {
    console.log('Final Status Result:', err.response?.status);
    console.log('Final Data Result:', err.response?.data);
  }
};

test();
