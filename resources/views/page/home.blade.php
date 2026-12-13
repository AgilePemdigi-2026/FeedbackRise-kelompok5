<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>FeedbackRise - Home</title>

    <link rel="stylesheet" href="{{ asset('css/home.css') }}?v={{ time() }}">

    <!-- Shared Navbar CSS -->
    <link rel="stylesheet" href="{{ asset('css/components/navbar.css') }}?v={{ time() }}">
</head>

<body>

    <div class="page">

        <!-- Shared Navbar -->
        @include('components.navbar', ['active' => 'home'])

        <main>

            <!-- Hero Section -->
            <section class="hero">

                <h1>
                    What would you like to<br>
                    analyze today?
                </h1>

                <form
                    class="issue-form"
                    id="issueForm"
                    action="#"
                    method="POST"
                >

                    @csrf

                    <input
                        type="text"
                        name="issue_url"
                        id="issueUrl"
                        placeholder="Input Issue URL"
                        autocomplete="off"
                        required
                    >

                    <button
                        type="submit"
                        class="submit-button"
                        id="analyzeButton"
                        aria-label="Analyze Issue"
                    >
                        <svg
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path
                                d="M12 18V6"
                                stroke="white"
                                stroke-width="2"
                                stroke-linecap="round"
                            />

                            <path
                                d="M7 11L12 6L17 11"
                                stroke="white"
                                stroke-width="2"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                            />
                        </svg>
                    </button>

                </form>

                <!-- Analysis Controls -->
                <div class="analysis-controls">

                    <label for="issueLimit">
                        Batas issue

                        <input
                            type="number"
                            id="issueLimit"
                            name="max_issues"
                            form="issueForm"
                            min="1"
                            max="{{ config('services.github.max_issues', 500) }}"
                            value="{{ min(config('services.github.max_issues', 500), max(1, config('services.github.default_limit', 20))) }}"
                            required
                        >
                    </label>

                    <label for="issueState">
                        Status

                        <select
                            id="issueState"
                            name="state"
                            form="issueForm"
                        >
                            <option
                                value="open"
                                @selected(config('services.github.state', 'open') === 'open')
                            >
                                Open
                            </option>

                            <option
                                value="closed"
                                @selected(config('services.github.state', 'open') === 'closed')
                            >
                                Closed
                            </option>

                            <option
                                value="all"
                                @selected(config('services.github.state', 'open') === 'all')
                            >
                                Open + Closed
                            </option>
                        </select>
                    </label>

                </div>

                <!-- Analysis Status -->
                <p
                    id="analysisStatus"
                    class="analysis-status"
                    role="status"
                    aria-live="polite"
                ></p>

            </section>


            <!-- FeedbackRise Introduction Section -->
            <section class="feedbackrise-intro">

                <div class="feedbackrise-intro-heading">

                    <h2>
                        Understand what your customers need
                        <span>Improve what matters</span>
                    </h2>

                </div>

                <div class="feedbackrise-intro-content">

                    <!-- Text -->
                    <div class="feedbackrise-intro-text">

                        <h1>FEEDBACKRISE</h1>

                        <p>
                            FEEDBACKRISE is a platform where customer feedback is
                            analyzed, categorized by common issues, prioritized based
                            on importance and transformed into actionable
                            recommendations for product improvement.
                        </p>

                    </div>

                    <!-- Illustration -->
                    <div class="feedbackrise-intro-image">

                        <img
                            src="{{ asset('images/icons-orang.png') }}"
                            alt="FeedbackRise Illustration"
                        >

                    </div>

                </div>

            </section>


            <!-- Our Features Section -->
            <section class="features">

                <div class="features-inner">

                    <div class="features-header">

                        <h2 class="features-title">
                            OUR <span>FEATURES</span>
                        </h2>

                        <p class="features-subtitle">
                            Everything you need to turn customer feedback
                            into clear insights and actionable improvements.
                        </p>

                    </div>

                    <div class="features-grid">

                        <!-- Smart Issue Grouping -->
                        <article class="feature-card feature-card--grouping">

                            <h3>Smart Issue Grouping</h3>

                            <p>
                                Groups similar feedback into relevant
                                issue categories for easier analysis.
                            </p>

                            <div class="card-icon" aria-hidden="true">
                                <svg width="53" height="53" viewBox="0 0 48 48" fill="none" stroke="#e85d2a" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M7 8h25a4 4 0 0 1 4 4v17a4 4 0 0 1-4 4H19l-8 7v-7H7a4 4 0 0 1-4-4V12a4 4 0 0 1 4-4Z"/>
                                    <path d="M14 16h15M14 22h11M19 28h10"/>
                                    <path d="M36 19h5a4 4 0 0 1 4 4v13a4 4 0 0 1-4 4h-2v4l-6-4h-8"/>
                                </svg>
                            </div>

                        </article>

                        <!-- Priority Detection -->
                        <article class="feature-card feature-card--priority">

                            <h3>Priority Detection</h3>

                            <p>
                                Determines the most important issues based
                                on frequency, severity, trend, and impact.
                            </p>

                            <div class="card-icon" aria-hidden="true">
                                <svg width="53" height="53" viewBox="0 0 48 48" fill="none" stroke="#e85d2a" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                                    <circle cx="19" cy="18" r="10"/>
                                    <path d="m26 25 12 12M15 18h8M19 14v8"/>
                                    <path d="M29 7h11v26H29M33 13h4M33 18h4M33 23h4"/>
                                    <path d="M8 34h15M8 39h19"/>
                                </svg>
                            </div>

                        </article>

                        <!-- Actionable Recommendations -->
                        <article class="feature-card feature-card--actions">

                            <h3>Actionable Recommendations</h3>

                            <p>
                                Provides suggested actions to help developers
                                address high-priority issues.
                            </p>

                            <div class="card-icon" aria-hidden="true">
                                <svg width="53" height="53" viewBox="0 0 48 48" fill="none" stroke="#e85d2a" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M24 4 28 8l6-1 2 6 6 3-2 6 2 6-6 3-2 6-6-1-4 4-4-4-6 1-2-6-6-3 2-6-2-6 6-3 2-6 6 1Z"/>
                                    <path d="m18 22 4 4 8-9"/>
                                    <path d="M8 36h9l4 4h13l6-6-3-3-7 4H22"/>
                                </svg>
                            </div>

                        </article>

                    </div>

                </div>

            </section>


            <!-- How It Works Section -->
            <section class="features how-it-works">

                <div class="features-inner">

                    <div class="features-header">

                        <h2 class="features-title">
                            HOW IT <span>WORKS</span>
                        </h2>

                        <p class="features-subtitle">
                            See how customer feedback is transformed into
                            clear insights and actionable recommendations
                            in just a few simple steps.
                        </p>

                    </div>

                    <div class="features-grid">

                        <!-- Step 1 -->
                        <article class="how-card how-card--input">

                            <h3>Input Customer Feedback</h3>

                            <p>
                                Upload or enter customer reviews,
                                complaints, or requests.
                            </p>

                            <div class="card-icon" aria-hidden="true">
                                <svg width="43" height="43" viewBox="0 0 48 48" fill="none" stroke="#e85d2a" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M24 31V7M15 16l9-9 9 9"/>
                                    <path d="M10 25v12a4 4 0 0 0 4 4h20a4 4 0 0 0 4-4V25"/>
                                </svg>
                            </div>

                        </article>

                        <!-- Step 2 -->
                        <article class="how-card how-card--analyze">

                            <h3>Analyze and Prioritize</h3>

                            <p>
                                Groups similar feedback and
                                identifies issue priorities.
                            </p>

                            <div class="card-icon" aria-hidden="true">
                                <svg width="43" height="43" viewBox="0 0 48 48" fill="none" stroke="#e85d2a" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                                    <circle cx="18" cy="18" r="10"/>
                                    <path d="m25 25 11 11M14 18h8M18 14v8"/>
                                    <path d="M29 6h11v28H29M32 13h5M32 18h5M32 23h5"/>
                                </svg>
                            </div>

                        </article>

                        <!-- Step 3 -->
                        <article class="how-card how-card--insights">

                            <h3>Get Insights and Recommendations</h3>

                            <p>
                                View key issues, priorities, and
                                recommended actions.
                            </p>

                            <div class="card-icon" aria-hidden="true">
                                <svg width="43" height="43" viewBox="0 0 48 48" fill="none" stroke="#e85d2a" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M12 7h24v35H12z"/>
                                    <path d="m16 15 2 2 4-5M25 15h7M16 24l2 2 4-5M25 24h7M16 33l2 2 4-5M25 33h7"/>
                                </svg>
                            </div>

                        </article>

                    </div>

                </div>

            </section>

        </main>


        <!-- Footer -->
        <footer class="footer">

            <div class="footer-inner">

                <div class="footer-main">

                    <!-- Logo and Description -->
                    <div class="footer-brand">

                        <img
                            src="{{ asset('images/logo-footer.png') }}"
                            alt="FeedbackRise"
                            class="footer-logo"
                        >

                        <p class="footer-description">
                            AI-powered platform that analyzes customer
                            feedback, identifies key issues, prioritizes
                            them, and provides actionable recommendations
                            for developers.
                        </p>

                    </div>


                    <!-- Contact and Navigation -->
                    <div class="footer-info">

                        <div class="footer-contact">

                            <div class="footer-contact-item">

                                <img
                                    src="{{ asset('images/icon-telf.png') }}"
                                    alt=""
                                    class="footer-contact-icon"
                                >

                                <div class="footer-contact-text">

                                    <span class="footer-contact-label">
                                        Phone
                                    </span>

                                    <a
                                        href="tel:+6281203749284"
                                        class="footer-contact-value"
                                    >
                                        +62 81203749284
                                    </a>

                                </div>

                            </div>


                            <div class="footer-contact-item">

                                <img
                                    src="{{ asset('images/icon-email.png') }}"
                                    alt=""
                                    class="footer-contact-icon"
                                >

                                <div class="footer-contact-text">

                                    <span class="footer-contact-label">
                                        Email
                                    </span>

                                    <a
                                        href="mailto:FeedbackRise@gmail.com"
                                        class="footer-contact-value"
                                    >
                                        FeedbackRise@gmail.com
                                    </a>

                                </div>

                            </div>

                        </div>


                        <nav class="footer-nav">

                            <h3>Navigation</h3>

                            <ul>
                                <li>
                                    <a href="{{ url('/home') }}">Home</a>
                                </li>

                                <li>
                                    <a href="{{ url('/history') }}">History</a>
                                </li>
                            </ul>

                        </nav>

                    </div>

                </div>


                <div class="footer-bottom">

                    &copy; {{ date('Y') }} FeedbackRise

                    <span class="footer-dot">&bull;</span>

                    All Rights Reserved

                </div>

            </div>

        </footer>

    </div>


    <!-- Shared Navbar JavaScript -->
    <script
        src="{{ asset('js/components/navbar.js') }}?v={{ time() }}"
        defer
    ></script>

    <!-- Home JavaScript -->
    <script
        src="{{ asset('js/page/home.js') }}?v={{ time() }}"
        defer
    ></script>

</body>
</html>
