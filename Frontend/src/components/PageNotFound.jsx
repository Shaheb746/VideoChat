import React from 'react'

const PageNotFound = () => {
  return (
    <div
     style={{
        background: `
            radial-gradient(circle at 20% 20%, #1e1b4b, transparent 40%),
            radial-gradient(circle at 80% 30%, #0f172a, transparent 40%),
            #1e1b4b
        `,
        height: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        fontSize: "30px",
        fontWeight: "bold"
        }}
    >
      404 Page Not Found
    </div>
  )
}

export default PageNotFound
