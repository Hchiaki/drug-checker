document.getElementById('drug-form').addEventListener('submit', function(event) {
    event.preventDefault();
    console.log('Form submitted');

    const drugName = document.getElementById('drug-name').value;
    const opeDay = document.getElementById('ope-day').value;
    const checkButton = document.getElementById('check-button');
    const loading = document.getElementById('loading');
    const results = document.getElementById('results');

    console.log('Drug Name:', drugName);
    console.log('Surgery Date:', opeDay);

    if (!drugName || !opeDay) {
        alert('薬剤名と手術予定日を入力してください。');
        return;
    }

    // Format date to YYYY/MM/DD
    const formattedOpeDay = new Date(opeDay).toLocaleDateString('ja-JP', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    });
    console.log('Formatted Surgery Date:', formattedOpeDay);

    const apiUrl = '/api/check';

    const data = {
        drug_name: drugName,
        ope_day: formattedOpeDay
    };
    console.log('Sending data to backend API:', JSON.stringify(data, null, 2));

    checkButton.disabled = true;
    loading.style.display = 'block';
    results.innerHTML = '';

    fetch(apiUrl, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    })
    .then(response => {
        console.log('Received response from backend');
        if (!response.ok) {
            throw new Error(`サーバーからの応答が正常ではありません: ${response.statusText}`);
        }
        return response.json();
    })
    .then(backendResponse => {
        console.log('Backend response data:', JSON.stringify(backendResponse, null, 2));

        // The backend now forwards the Dify response, so the structure should be the same.
        // Assuming the text response is in backendResponse.data.outputs.text
        const resultText = backendResponse.data && backendResponse.data.outputs && backendResponse.data.outputs.text;

        if (resultText) {
            // Split the response by newlines to create a list
            const items = resultText.trim().split('\n');
            items.forEach(item => {
                const li = document.createElement('li');
                li.textContent = item;
                results.appendChild(li);
            });
        } else {
            const li = document.createElement('li');
            li.textContent = '有効な結果が得られませんでした。';
            results.appendChild(li);
        }
    })
    .catch(error => {
        console.error('Error fetching data from Dify:', error);
        results.innerHTML = `<li>エラーが発生しました: ${error.message}</li>`;
    })
    .finally(() => {
        console.log('Fetch finished');
        checkButton.disabled = false;
        loading.style.display = 'none';
    });
});
