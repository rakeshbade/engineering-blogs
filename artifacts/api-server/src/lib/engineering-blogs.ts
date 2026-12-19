export type EngineeringBlog = {
  name: string;
  url: string;
  feedUrl?: string;
};

// This list follows the links in ByteByteGo's article. Its Zoom link appears
// twice; it is represented once here because both links point to the same blog.
export const engineeringBlogs: EngineeringBlog[] = [
  {
    name: "Netflix TechBlog",
    url: "https://medium.com/netflix-techblog",
    feedUrl: "https://medium.com/feed/netflix-techblog",
  },
  {
    name: "Uber Blog",
    url: "https://eng.uber.com/",
    feedUrl: "https://eng.uber.com/feed/",
  },
  {
    name: "The Cloudflare Blog",
    url: "https://blog.cloudflare.com/",
    feedUrl: "https://blog.cloudflare.com/rss/",
  },
  {
    name: "Engineering at Meta",
    url: "https://engineering.fb.com/",
    feedUrl: "https://engineering.fb.com/feed/",
  },
  {
    name: "LinkedIn Engineering",
    url: "https://engineering.linkedin.com/blog",
    feedUrl: "https://engineering.linkedin.com/blog.rss",
  },
  {
    name: "AWS Architecture Blog",
    url: "https://aws.amazon.com/blogs/architecture/",
    feedUrl: "https://aws.amazon.com/blogs/architecture/feed/",
  },
  {
    name: "Stripe Blog: Engineering",
    url: "https://stripe.com/blog/engineering",
    feedUrl: "https://stripe.com/blog/engineering.rss",
  },
  {
    name: "Discord Blog: Engineering & Developers",
    url: "https://discord.com/category/engineering",
    feedUrl: "https://discord.com/blog/rss",
  },
  {
    name: "Slack Engineering",
    url: "https://slack.engineering/",
    feedUrl: "https://slack.engineering/feed/",
  },
  {
    name: "Asana Engineering Blog",
    url: "https://blog.asana.com/category/eng/",
    feedUrl: "https://blog.asana.com/category/eng/feed/",
  },
  {
    name: "Atlassian Developer",
    url: "https://developer.atlassian.com/blog/",
    feedUrl: "https://developer.atlassian.com/blog/feed/",
  },
  {
    name: "Auth0 Blog",
    url: "https://auth0.com/blog/",
    feedUrl: "https://auth0.com/blog/rss.xml",
  },
  {
    name: "AWS News Blog",
    url: "https://aws.amazon.com/blogs/aws/",
    feedUrl: "https://aws.amazon.com/blogs/aws/feed/",
  },
  {
    name: "Booking.com Tech Blog",
    url: "https://blog.booking.com/",
    feedUrl: "https://blog.booking.com/rss.xml",
  },
  {
    name: "Canva Engineering Blog",
    url: "https://engineering.canva.com/",
    feedUrl: "https://engineering.canva.com/feed.xml",
  },
  {
    name: "Cloudera Blog",
    url: "https://blog.cloudera.com/",
    feedUrl: "https://blog.cloudera.com/feed/",
  },
  {
    name: "Cockroach Labs Blog",
    url: "https://www.cockroachlabs.com/blog/",
    feedUrl: "https://www.cockroachlabs.com/blog/feed/",
  },
  {
    name: "Coinbase Blog",
    url: "https://engineering.coinbase.com/",
    feedUrl: "https://engineering.coinbase.com/feed/",
  },
  {
    name: "Confluent Blog",
    url: "https://www.confluent.io/blog/",
    feedUrl: "https://www.confluent.io/blog/feed/",
  },
  {
    name: "Credit Karma Engineering",
    url: "https://engineering.creditkarma.com/",
  },
  {
    name: "Databricks Blog",
    url: "https://databricks.com/blog",
    feedUrl: "https://www.databricks.com/blog/feed",
  },
  {
    name: "Docker Blog",
    url: "https://blog.docker.com/",
    feedUrl: "https://www.docker.com/blog/feed/",
  },
  {
    name: "DoorDash Engineering",
    url: "https://doordash.engineering/blog/",
    feedUrl: "https://doordash.engineering/blog/feed/",
  },
  {
    name: "Dropbox Tech Blog",
    url: "https://blogs.dropbox.com/tech/",
  },
  {
    name: "Ebay Inc. Tech Blog",
    url: "https://www.ebayinc.com/stories/blogs/tech/",
    feedUrl: "https://www.ebayinc.com/stories/blogs/tech/feed/",
  },
  {
    name: "Elastic Blog",
    url: "https://www.elastic.co/blog",
    feedUrl: "https://www.elastic.co/blog/feed",
  },
  {
    name: "Eventbrite Engineering",
    url: "https://www.eventbrite.com/engineering/",
  },
  {
    name: "Expedia Group Tech Blog",
    url: "https://medium.com/expedia-group-tech",
    feedUrl: "https://medium.com/feed/expedia-group-tech",
  },
  {
    name: "GitHub Engineering",
    url: "https://githubengineering.com/",
    feedUrl: "https://github.blog/engineering/feed/",
  },
  {
    name: "Grab Tech",
    url: "https://engineering.grab.com/",
    feedUrl: "https://engineering.grab.com/feed.xml",
  },
  {
    name: "Grafana Labs Blog",
    url: "https://grafana.com/blog/",
    feedUrl: "https://grafana.com/blog/index.xml",
  },
  {
    name: "Groupon Product and Engineering",
    url: "https://engineering.groupon.com/",
  },
  {
    name: "Gusto Engineering",
    url: "https://engineering.gusto.com/",
  },
  {
    name: "Heroku Blog",
    url: "https://blog.heroku.com/engineering",
    feedUrl: "https://blog.heroku.com/feed",
  },
  {
    name: "HubSpot Product Team & Engineering",
    url: "https://product.hubspot.com/blog/topic/engineering",
    feedUrl: "https://product.hubspot.com/blog/topic/engineering/rss.xml",
  },
  {
    name: "Indeed Engineering",
    url: "https://engineering.indeedblog.com/blog/",
  },
  {
    name: "Building at Instacart",
    url: "https://tech.instacart.com/",
    feedUrl: "https://medium.com/feed/instacart",
  },
  {
    name: "Instagram Engineering",
    url: "https://engineering.instagram.com/",
  },
  {
    name: "Intel Technical Library",
    url: "https://software.intel.com/en-us/blogs/",
  },
  {
    name: "Jane Street Tech Blog",
    url: "https://blogs.janestreet.com/category/ocaml/",
    feedUrl: "https://blogs.janestreet.com/category/ocaml/feed/",
  },
  {
    name: "Khan Academy Engineering",
    url: "https://engineering.khanacademy.org/",
  },
  {
    name: "LINE Engineering",
    url: "https://engineering.linecorp.com/en/blog",
    feedUrl: "https://engineering.linecorp.com/en/blog/rss",
  },
  {
    name: "Lyft Engineering",
    url: "https://eng.lyft.com/",
    feedUrl: "https://medium.com/feed/lyft",
  },
  {
    name: "Mixpanel Engineering",
    url: "https://engineering.mixpanel.com/",
  },
  {
    name: "Nextdoor Engineering",
    url: "https://engblog.nextdoor.com/",
  },
  {
    name: "Nvidia Blog",
    url: "https://blogs.nvidia.com/",
    feedUrl: "https://blogs.nvidia.com/feed/",
  },
  {
    name: "Okta Developer",
    url: "https://developer.okta.com/blog/",
    feedUrl: "https://developer.okta.com/blog/feed.xml",
  },
  {
    name: "The Paypal Technology Blog",
    url: "https://www.paypal-engineering.com/",
    feedUrl: "https://medium.com/feed/paypal-engineering",
  },
  {
    name: "Pinterest Engineering",
    url: "https://medium.com/@Pinterest_Engineering",
    feedUrl: "https://medium.com/feed/@Pinterest_Engineering",
  },
  {
    name: "Postman Blog",
    url: "https://blog.postman.com/",
    feedUrl: "https://blog.postman.com/feed/",
  },
  {
    name: "PubNub Blog",
    url: "https://www.pubnub.com/blog/",
    feedUrl: "https://www.pubnub.com/blog/feed/",
  },
  {
    name: "Engineering at Quora",
    url: "https://engineering.quora.com/",
    feedUrl: "https://engineering.quora.com/feed",
  },
  {
    name: "Rapid Blog",
    url: "https://blog.rapidapi.com/",
    feedUrl: "https://blog.rapidapi.com/feed/",
  },
  {
    name: "RedditEng",
    url: "https://www.reddit.com/r/RedditEng/",
    feedUrl: "https://www.reddit.com/r/RedditEng/.rss",
  },
  {
    name: "Red Hat Developer Blog",
    url: "https://developers.redhat.com/blog/",
    feedUrl: "https://developers.redhat.com/blog/feed",
  },
  {
    name: "Riot Games Technology",
    url: "https://engineering.riotgames.com/",
    feedUrl: "https://engineering.riotgames.com/blog/feed",
  },
  {
    name: "Snap Engineering",
    url: "https://eng.snap.com/blog",
    feedUrl: "https://eng.snap.com/feed",
  },
  {
    name: "Shopify Engineering",
    url: "https://shopify.engineering/",
    feedUrl: "https://shopify.engineering/blogs/engineering.atom",
  },
  {
    name: "Square Corner Blog",
    url: "https://corner.squareup.com/",
    feedUrl: "https://developer.squareup.com/blog/feed.xml",
  },
  {
    name: "Squarespace Engineering",
    url: "https://engineering.squarespace.com/",
    feedUrl: "https://engineering.squarespace.com/blog?format=rss",
  },
  {
    name: "Stack Overflow Engineering",
    url: "https://stackoverflow.blog/engineering/",
    feedUrl: "https://stackoverflow.blog/engineering/feed/",
  },
  {
    name: "Stitch Fix Technology",
    url: "https://multithreaded.stitchfix.com/blog/",
    feedUrl: "https://multithreaded.stitchfix.com/blog/feed.xml",
  },
  {
    name: "SurveyMonkey Engineering",
    url: "https://engineering.surveymonkey.com/",
    feedUrl: "https://engineering.surveymonkey.com/feed/",
  },
  {
    name: "ThoughtWorks Insights",
    url: "https://www.thoughtworks.com/insights",
    feedUrl: "https://www.thoughtworks.com/insights/rss",
  },
  {
    name: "Thumbtack Engineering",
    url: "https://www.thumbtack.com/engineering/",
  },
  {
    name: "Timescale Blog",
    url: "https://blog.timescale.com/",
    feedUrl: "https://blog.timescale.com/rss.xml",
  },
  {
    name: "Tinder Tech Blog",
    url: "https://tech.gotinder.com/",
    feedUrl: "https://tech.gotinder.com/feed.xml",
  },
  {
    name: "Toptal Blog",
    url: "https://www.toptal.com/blog",
    feedUrl: "https://www.toptal.com/blog.rss",
  },
  {
    name: "Twilio Blog",
    url: "https://www.twilio.com/blog/",
    feedUrl: "https://www.twilio.com/blog/engineering/feed",
  },
  {
    name: "Twitter Engineering",
    url: "https://blog.twitter.com/engineering",
    feedUrl: "https://blog.twitter.com/content/dam/blog-twitter/official/en_us/rss/engineering.xml",
  },
  {
    name: "Twitch Blog",
    url: "https://blog.twitch.tv/en/tags/engineering/",
  },
  {
    name: "Wayfair Tech Blog",
    url: "https://engineering.wayfair.com/",
  },
  {
    name: "Yelp Engineering Blog",
    url: "https://engineeringblog.yelp.com/",
    feedUrl: "https://engineeringblog.yelp.com/feeds/posts/default",
  },
  {
    name: "The Zapier Engineering Blog",
    url: "https://zapier.com/engineering/",
    feedUrl: "https://zapier.com/engineering/feed",
  },
  {
    name: "Zendesk Engineering",
    url: "https://medium.com/zendesk-engineering",
    feedUrl: "https://medium.com/feed/zendesk-engineering",
  },
  {
    name: "Zillow Tech Hub",
    url: "https://www.zillow.com/engineering/",
  },
  {
    name: "Zomato Blog",
    url: "https://engineering.zomato.com/",
  },
  {
    name: "Zoom Developer Blog",
    url: "https://developers.zoom.us/blog/",
    feedUrl: "https://developers.zoom.us/blog/feed/",
  },
  {
    name: "Zynga Engineering Blog",
    url: "https://www.zynga.com/blogs/engineering/",
  },
];
