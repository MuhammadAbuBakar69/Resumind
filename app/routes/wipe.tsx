import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { usePuterStore } from "~/lib/puter";
import type { FSItem } from "~/types";
import { listUserResourceKeys } from "~/lib/security";

const WipeApp = () => {
    const { auth, isLoading, error, clearError, fs, ai, kv } = usePuterStore();
    const navigate = useNavigate();
    const [files, setFiles] = useState<FSItem[]>([]);

    const loadFiles = async () => {
        const files = (await fs.readDir("./")) as FSItem[];
        setFiles(files);
    };

    useEffect(() => {
        loadFiles();
    }, []);

    useEffect(() => {
        if (!isLoading && !auth.isAuthenticated) {
            navigate("/auth?next=/wipe");
        }
    }, [isLoading]);

    const handleDelete = async () => {
        if (!auth.user?.username) return;
        const confirmed = window.confirm('This will permanently remove your saved resumes and profile data. Continue?');
        if (!confirmed) return;

        const userPrefix = auth.user.username;
        const paths = (await fs.readDir('./')) || [];
        await Promise.all(paths.map((file) => fs.delete(file.path)));

        const kvResumes = (await listUserResourceKeys(kv, userPrefix, 'resume')) || [];
        for (const item of kvResumes as { key?: string }[]) {
            if (item?.key) await kv.delete(item.key);
        }

        const kvHrResumes = (await listUserResourceKeys(kv, userPrefix, 'resume-hr')) || [];
        for (const item of kvHrResumes as { key?: string }[]) {
            if (item?.key) await kv.delete(item.key);
        }

        await kv.delete(`profile:${userPrefix}`);
        loadFiles();
    };

    if (isLoading) {
        return <div>Loading...</div>;
    }

    if (error) {
        return <div>Error {error}</div>;
    }

    return (
        <div>
            Authenticated as: {auth.user?.username}
            <div>Existing files:</div>
            <div className="flex flex-col gap-4">
                {files.map((file) => (
                    <div key={file.id} className="flex flex-row gap-4">
                        <p>{file.name}</p>
                    </div>
                ))}
            </div>
            <div>
                <button
                    className="bg-blue-500 text-white px-4 py-2 rounded-md cursor-pointer"
                    onClick={() => handleDelete()}
                >
                    Wipe App Data
                </button>
            </div>
        </div>
    );
};

export default WipeApp;
