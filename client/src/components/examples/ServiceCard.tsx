import ServiceCard from '../ServiceCard'

export default function ServiceCardExample() {
  return (
    <div className="flex flex-col gap-4 items-center w-full">
      <ServiceCard 
        title="Право на временное проживание (воссоединение семьи)"
        onClick={() => console.log('Service selected')}
      />
      <ServiceCard isPlaceholder />
    </div>
  )
}
