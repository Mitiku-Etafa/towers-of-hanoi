export default function GameLayout({ children }) {

    return (
        <div className="
      min-h-screen
      bg-slate-100
      flex
      flex-col
      items-center
      p-8
    ">

            <h1 className="
        text-4xl
        font-bold
        text-blue-600
        mb-8
      ">
                Towers of Hanoi
            </h1>


            {children}

        </div>
    );
}