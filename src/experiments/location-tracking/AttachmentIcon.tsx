export default function Icon({ name, size = 18 }: { name: "media" | "file" | "pin" | "send"; size?: number }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className="shrink-0">
            {name === "media" && <>
                <rect x="2" y="6" width="16" height="16" rx="3" fill="currentColor" opacity=".35" />
                <rect x="6" y="2" width="16" height="16" rx="3" fill="currentColor" />
                <circle cx="11" cy="7" r="1.6" fill="white" />
                <path d="m7 15 5-5 3 3 2-2 4 4" fill="white" opacity=".85" />
            </>}
            {name === "file" && <>
                <path d="M3 5h10l5 5v11H3Z" fill="currentColor" opacity=".3" />
                <path d="M7 2h9l5 5v13a2 2 0 0 1-2 2H7Z" fill="currentColor" />
                <path d="M16 2v5h5M11 12h6M11 16h6" stroke="white" strokeWidth="1.3" opacity=".8" />
            </>}
            {name === "pin" && <>
                <path d="M12 2a8 8 0 0 1 8 8c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 8-8" fill="currentColor" />
                <circle cx="12" cy="10" r="3" fill="white" />
            </>}
            {name === "send" && <>
                <path d="M21.5 2.5 3 9.8c-.8.3-.8 1.4 0 1.7l7.1 2.4 2.4 7.1c.3.8 1.4.8 1.7 0Z" fill="currentColor" />
                <path d="m10.1 13.9 6.5-6.5" stroke="#999" strokeWidth="1.2" />
            </>}
        </svg>
    );
}
