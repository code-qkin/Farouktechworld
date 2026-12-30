const axios = require('axios')
async function test() {
  try {
    const res = await axios.get('http://127.0.0.1:8000/api/inventory/factory-defects', {
      headers: {
        'Accept': 'application/json',
        'Authorization': 'Bearer 12|DCZE3AkEEW6zZU1bPbpnxgEMVA1gZTloaquQ1DANc7211f45'
      }
    })
    console.log(res.data)
  } catch (e) {
    console.log("Error:", e.response ? e.response.data : e.message)
  }
}
test()
