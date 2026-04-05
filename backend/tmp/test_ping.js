import axios from 'axios';

const test = async () => {
  try {
    const res = await axios.get('http://127.0.0.1:5000/api/groups/ping');
    console.log('Ping Response:', res.data);
  } catch (err) {
    console.log('Ping Error Status:', err.response?.status);
  }
};

test();
