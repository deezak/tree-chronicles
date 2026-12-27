import React, { useState, useEffect, Suspense } from 'react';
// import BlogPost from '../components/BlogPost';
import { ref, deleteObject } from "firebase/storage"; // Import for Firebase Storage
import { collection, deleteDoc, doc, orderBy, query, getDocs } from 'firebase/firestore';
import { db, storage } from '../firebase';
import { toast } from "react-toastify";
import './Blogs.css';

// Lazy load components
const BlogPost = React.lazy(() => import('../components/BlogPost'));

const Blogs = ({ setActive, user, active }) => {
    const [loading, setLoading] = useState(true);
    const [blogs, setBlogs] = useState([]);


    useEffect(() => {
        const getBlogsData = async () => {
            setLoading(true);
            const blogRef = collection(db, "blogs");
            const q = query(blogRef, orderBy("timestamp", "desc"));
            const docSnapshot = await getDocs(q);
            setBlogs(docSnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
            setLoading(false);
        };

        getBlogsData();
        setActive("blogs");
    }, [setActive]);

    const handleDelete = async (id, imgUrls) => {
        if (window.confirm("Are you sure you want to delete this blog?")) {
            try {
                setLoading(true);
                await deleteDoc(doc(db, "blogs", id));
                // Delete all images from Firebase Storage
                const deleteImagesPromises = imgUrls.map(async (imageUrl) => {
                    const imageRef = ref(storage, imageUrl);
                    await deleteObject(imageRef);
                });
                await Promise.all(deleteImagesPromises);
                setBlogs((prevBlogs) => prevBlogs.filter((blog) => blog.id !== id));
                toast.success("Blog deleted successfully");
                setLoading(false);
            } catch (err) {
                console.log(err);
                setLoading(false);
            }
        }
    };

    return (
        <main className="blogs-page">
            <header className="scrapbook-page-header">
                {/* <p>THE TRAVEL ARCHIVE / FIELD NOTES</p> */}
                <h2 className='latest-posts'>Latest Posts</h2>
                {/* <span>Collected moments, places, and stories</span> */}
            </header>
            {loading ? (
                <div className="blocks-loading" style={{padding: "13vh 0 0 0"}}>
                    <div className="block-loading orange"></div>
                    <div className="block-loading blue"></div>
                </div>
            ) : (
                <div style={{ display: "block" }}>
                    
                    {/* <BlogPost
                        className="blogs-flex"
                        isMap={false}
                        blogs={blogs}
                        user={user}
                        handleDelete={handleDelete}
                    />
                    <PaginationControls
                        currentPage={currentPage}
                        noOfPages={noOfPages}
                        handlePageChange={handlePageChange}
                    /> */}
                    <Suspense fallback={
                        <div className="blocks-loading" style={{padding: "13vh 0 0 0"}}>
                            <div className="block-loading orange"></div>
                            <div className="block-loading blue"></div>
                        </div>
                    }>
                        <BlogPost
                        className="blogs-flex"
                        isMap={false}
                        framed
                        blogs={blogs}
                        user={user}
                        handleDelete={handleDelete}
                        />
                    </Suspense>
                </div>
            )}
        </main>
    );
};

export default Blogs;
