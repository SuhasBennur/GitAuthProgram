import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [rerender, setRerender] = useState(false)
  const VITE_GITHUB_CLIENT_ID = import.meta.env.VITE_GITHUB_CLIENT_ID;
  const [userData, setUserData] = useState({});
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const queryString = window.location.search;
    const urlParams = new URLSearchParams(queryString);
    const codeParam = urlParams.get('code');
    console.log("code", codeParam);
    console.log("this",import.meta.env);
    if (codeParam && localStorage.getItem("accessToken") === null) {
      async function getAccessToken() {
        await fetch("http://localhost:4000/getAccessToken?code=" + codeParam, {
          method: "GET"
        }).then(response => response.json())
          .then(data => {
            console.log("Access Token Data:", data);
            if (data.access_token) {
              localStorage.setItem("accessToken", data.access_token);
              setRerender(!rerender);
            }
          })
      }
      getAccessToken();
    }
  }, [])

  async function getUserData() {
    await fetch("http://localhost:4000/getUserData", {
      method: "GET",
      headers: {
        "Authorization": "Bearer " + localStorage.getItem("accessToken")
      }
    }).then(response => response.json())
      .then(data => {
        console.log("User Data:", data);
        setUserData(data);
      })
      .catch(error => {
        console.error("Error fetching user data:", error);
      });
  }

  async function getUserRepos() {
    await fetch('http://localhost:4000/getUserRepos')
      .then(res => res.json())
      .then(data => {
        console.log("Repos Data:", data);
        setRepos(data);
        setLoading(false);
      });
  }


  function loginwithGithub() {
    
    window.location.assign("https://github.com/login/oauth/authorize?client_id=" + VITE_GITHUB_CLIENT_ID)
  }

  return (
    <>
      <div className='App'>
        <header className='App-header'>
          <h1>Github Trial</h1>
          {localStorage.getItem("accessToken") ?
            <>
              <h3>You are logged in</h3>
              <button className='btn' onClick={() => { localStorage.removeItem("accessToken"); setRerender(!rerender) }}>Log Out</button>
              <br/>
              <br/>
              <button className='btn' onClick={getUserData}>Get Your Data</button>
              {
                Object.keys(userData).length > 0 ?
                  <div>
                    <p>Username: {userData.login}</p>
                    <p>Name: {userData.name}</p>
                    <p>Public Repos: {userData.public_repos}</p>
                    <br/>
                    <button className='btn' onClick={getUserRepos}>Get Your Repos</button>
                    <h2>Your GitHub Repositories</h2>
                    <div style={{ marginTop: "20px", marginLeft: "100px" }}>
                    <table border="1" cellPadding="10" style={{ borderCollapse: "collapse", justifyContent: "center" }}>
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Link</th>
                        </tr>
                      </thead>
                      <tbody>
                        {repos.map((repo) => (
                          <tr key={repo.id}>
                            <td>{repo.name}</td>
                            <td>
                              <a href={repo.html_url} target="_blank" rel="noopener noreferrer">
                                View Repo
                              </a>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    </div>
                  </div>
                  :
                  <p>No user data fetched yet.</p>
              }
            </>
            :
            <>
              <h1>User is not logged in</h1>
              <button className='btn' onClick={loginwithGithub}>Login with github</button>
            </>
          }
        </header>
      </div>
    </>
  )
}

export default App
