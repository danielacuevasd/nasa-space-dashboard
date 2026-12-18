export interface ImageOfTheDay {
  id: string
  title: string
  description: string
  /** Publication date (YYYY-MM-DD) on US Eastern time, as NASA dates it. */
  date: string
  /** Image resized for the page. */
  imageUrl: string
  /** Original upload, often several MB. */
  fullImageUrl: string
  /** The image's page on nasa.gov. */
  pageUrl: string
}
